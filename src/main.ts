// Browser entry: fills <div id="bunny-time"> in the language of the page.
import { calendar } from "../calendars/season.ts";
import { localIso } from "./calendar.ts";
import { viewOn } from "./view.ts";
import { words, type Lang } from "./words.ts";

function start(root: HTMLElement): void {
  const lang: Lang = document.documentElement.lang === "es" ? "es" : "en";
  const w = words[lang];
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = "") => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  let shown = "";

  function render(): void {
    const today = localIso(new Date());
    if (today === shown) return;
    shown = today;
    const v = viewOn(calendar, lang, today);
    const art = el("pre", "bt-art", v.art);
    art.setAttribute("aria-hidden", "true");
    const nodes: HTMLElement[] = [];
    if (v.note) nodes.push(el("p", "bt-note", v.note));
    if (v.units.length) {
      // A page shell lays these out as columns or rows.
      const units = el("dl", "bt-now");
      for (const u of v.units) {
        const unit = el("div", "bt-unit");
        unit.append(el("dt", "bt-name", u.name), el("dd", "bt-dates", u.dates), el("dd", "bt-when", u.when));
        units.append(unit);
      }
      nodes.push(units);
    }
    nodes.push(el("p", "bt-sr", v.spokenToday), art);
    if (v.legend) nodes.push(el("p", "bt-legend", v.legend));
    if (v.copy) {
      const { text, label } = v.copy;
      const button = el("button", "bt-copy", w.copy);
      button.type = "button";
      const status = el("p", "bt-status");
      status.setAttribute("role", "status");
      button.onclick = () => {
        // No clipboard on plain http or old browsers: say so, the text stays selectable.
        Promise.resolve()
          .then(() => navigator.clipboard.writeText(text))
          .then(
            () => (status.textContent = w.copied),
            () => (status.textContent = w.copyFailed),
          );
      };
      nodes.push(el("p", "bt-for", label), el("pre", "bt-anchors", text), button, status);
    }
    root.replaceChildren(...nodes);
  }

  render();
  // The day rolls over while a tab stays open.
  setInterval(render, 60_000);
  document.addEventListener("visibilitychange", render);
}

const root = document.getElementById("bunny-time");
if (root) start(root);
