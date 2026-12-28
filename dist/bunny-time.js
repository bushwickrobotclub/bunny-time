// bunny-time, AGPL-3.0-or-later. Source: https://github.com/bushwickrobotclub/bunny-time
"use strict";
(() => {
  // calendars/season.ts
  var calendar = {
    season: { number: 1, name: { en: "Winter 2027", es: "Invierno 2027" }, start: "2026-12-21", end: "2027-03-20" },
    skips: [
      { start: "2026-12-21", end: "2027-01-03", hops: ["2026-12-23", "2026-12-27", "2026-12-30", "2027-01-03"] },
      { start: "2027-01-04", end: "2027-01-17", hops: ["2027-01-06", "2027-01-10", "2027-01-13", "2027-01-17"] },
      { start: "2027-01-18", end: "2027-01-31", hops: ["2027-01-20", "2027-01-24", "2027-01-27", "2027-01-31"] },
      { start: "2027-02-01", end: "2027-02-14", hops: ["2027-02-03", "2027-02-07", "2027-02-10", "2027-02-14"] },
      { start: "2027-02-15", end: "2027-02-28", hops: ["2027-02-17", "2027-02-21", "2027-02-24", "2027-02-28"] },
      { start: "2027-03-01", end: "2027-03-14", hops: ["2027-03-03", "2027-03-07", "2027-03-10", "2027-03-14"] }
    ],
    rest: { start: "2027-03-15", end: "2027-03-20" }
  };

  // src/calendar.ts
  var DAY = 864e5;
  function dayNumber(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / DAY;
  }
  function isoFromDayNumber(n) {
    return new Date(n * DAY).toISOString().slice(0, 10);
  }
  function localIso(now) {
    const two = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  }
  var daysBetween = (from, to) => dayNumber(to) - dayNumber(from);
  function nextHop(cal, today) {
    for (const [s, skip] of cal.skips.entries()) {
      for (const [h, date] of skip.hops.entries()) {
        if (date >= today) {
          return {
            date,
            skip: s + 1,
            hop: h + 1,
            seasonLeft: daysBetween(date, cal.season.end),
            skipLeft: daysBetween(date, skip.end)
          };
        }
      }
    }
    return null;
  }
  function stateOn(cal, today) {
    if (today > cal.season.end) return { phase: "after", next: null };
    const next = nextHop(cal, today);
    if (today < cal.season.start) return { phase: "before", startsIn: daysBetween(today, cal.season.start), next };
    const seasonLeft = daysBetween(today, cal.season.end);
    const i = cal.skips.findIndex((s) => today >= s.start && today <= s.end);
    if (i < 0) return { phase: "rest", seasonLeft, next };
    const skip = cal.skips[i];
    const done = skip.hops.filter((h) => h <= today).length;
    return {
      phase: "skip",
      skip: i + 1,
      hop: done || null,
      hopToday: skip.hops.includes(today),
      seasonLeft,
      skipLeft: daysBetween(today, skip.end),
      next
    };
  }

  // src/words.ts
  var esMonths = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var enDays = (d) => d === 1 ? "1 day" : `${d} days`;
  var esDays = (d) => d === 1 ? "1 día" : `${d} días`;
  var esLeft = (d) => d === 1 ? "queda 1 día" : `quedan ${d} días`;
  var words = {
    en: {
      weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      dayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      season: (n) => `Jump ${n}`,
      skip: (n) => `Skip ${n}`,
      hop: (n) => `Hop ${n}`,
      range: (from, to) => `${from}–${to}`,
      left: (d) => `${d}d left`,
      inDays: (d) => `in ${enDays(d)}`,
      hopToday: "today!",
      day: (m, d) => `${m}/${d}`,
      date: (w, d) => `${w} ${d}`,
      rest: "rest days: rest, vision, plan",
      after: (s) => `Jump ${s} is complete. Jump ${s + 1} isn't written yet.`,
      hopMark: "* = hop day",
      today: (date) => `today is ${date}`,
      hopDays: (dates) => `hop days this week: ${dates}`,
      copy: "copy for the hop message",
      copyFor: (h, date) => `numbers for Hop ${h}, ${date}`,
      copied: "copied",
      copyFailed: "couldn't copy: select the text above",
      anchors: (k, kl, s, sl) => `🕐 Skip ${k}: ${kl}d left · Jump ${s}: ${sl}d left`
    },
    es: {
      weekdays: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"],
      dayNames: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
      season: (n) => `Jump ${n}`,
      skip: (n) => `Skip ${n}`,
      hop: (n) => `Hop ${n}`,
      range: (from, to) => `${from}–${to}`,
      left: (d) => `${d === 1 ? "queda" : "quedan"} ${d}d`,
      inDays: (d) => `en ${esDays(d)}`,
      hopToday: "¡hoy!",
      day: (m, d) => `${d} ${esMonths[m - 1]}`,
      date: (w, d) => `${w} ${d}`,
      rest: "días de descanso: descansar, imaginar, planear",
      after: (s) => `El Jump ${s} terminó. El Jump ${s + 1} todavía no está escrito.`,
      hopMark: "* = día de hop",
      today: (date) => `hoy es ${date}`,
      hopDays: (dates) => `días de hop de esta semana: ${dates}`,
      copy: "copiar para el mensaje del hop",
      copyFor: (h, date) => `números para el Hop ${h}, ${date}`,
      copied: "copiado",
      copyFailed: "no se pudo copiar: selecciona el texto de arriba",
      anchors: (k, kl, s, sl) => `🕐 Skip ${k}: ${esLeft(kl)} · Jump ${s}: ${esLeft(sl)}`
    }
  };

  // src/view.ts
  var BUNNY = [" (\\(\\", " (._.)", "c(___)"];
  function formatDate(w, iso) {
    const d = new Date(dayNumber(iso) * 864e5);
    return w.date(w.dayNames[d.getUTCDay()], w.day(d.getUTCMonth() + 1, d.getUTCDate()));
  }
  function weekOf(w, name, span, hops, today) {
    const now = dayNumber(today);
    const weekday = new Date(now * 864e5).getUTCDay();
    const days = w.weekdays.map((label, i) => {
      const iso = isoFromDayNumber(now - weekday + i);
      const inside = iso >= span.start && iso <= span.end;
      return { label, date: inside ? Number(iso.slice(8)) + (hops.includes(iso) ? "*" : "") : "" };
    });
    return { name, days, today: weekday };
  }
  function copyText(cal, s) {
    const n = s.next;
    if (!n) return null;
    return ["en", "es"].map((l) => words[l].anchors(n.skip, n.skipLeft, cal.season.number, n.seasonLeft)).join("\n");
  }
  function viewOn(cal, lang, today) {
    const w = words[lang];
    const s = stateOn(cal, today);
    const { number, name } = cal.season;
    const text = copyText(cal, s);
    const view = {
      note: null,
      units: [],
      week: null,
      legend: null,
      spokenToday: w.today(formatDate(w, today)),
      copy: text && s.next ? { text, label: w.copyFor(s.next.hop, formatDate(w, s.next.date)) } : null
    };
    if (s.phase === "after") return { ...view, note: w.after(number) };
    const short = (iso) => {
      const [, m, d] = iso.split("-").map(Number);
      return w.day(m, d);
    };
    const interval = (label, x, when) => ({ name: label, dates: w.range(short(x.start), short(x.end)), when });
    if (s.phase === "before") return { ...view, units: [interval(w.season(number), cal.season, w.inDays(s.startsIn))] };
    const jump = interval(w.season(number), cal.season, w.left(s.seasonLeft));
    const hops = cal.skips.flatMap((x) => x.hops);
    view.week = weekOf(w, name[lang], cal.season, hops, today);
    view.legend = w.hopMark;
    view.spokenToday = `${name[lang]}. ${view.spokenToday}`;
    if (s.phase === "rest") return { ...view, note: w.rest, units: [jump] };
    if (s.next) {
      const when = s.hopToday ? w.hopToday : w.inDays(daysBetween(today, s.next.date));
      view.units.push({ name: w.hop(s.next.hop), dates: formatDate(w, s.next.date), when });
    }
    view.units.push(interval(w.skip(s.skip), cal.skips[s.skip - 1], w.left(s.skipLeft)), jump);
    const week = (iso) => dayNumber(iso) - new Date(dayNumber(iso) * 864e5).getUTCDay();
    const thisWeek = hops.filter((h) => week(h) === week(today)).map((h) => formatDate(w, h));
    view.spokenToday += `. ${w.hopDays(thisWeek.join(", "))}`;
    return view;
  }

  // src/main.ts
  function start(root2) {
    const lang = document.documentElement.lang === "es" ? "es" : "en";
    const w = words[lang];
    const el = (tag, cls, text = "") => {
      const node = document.createElement(tag);
      node.className = cls;
      node.textContent = text;
      return node;
    };
    let shown = "";
    function render() {
      const today = localIso(/* @__PURE__ */ new Date());
      if (today === shown) return;
      shown = today;
      const v = viewOn(calendar, lang, today);
      const art = el("div", "bt-art");
      art.setAttribute("aria-hidden", "true");
      const bunny = el("pre", "bt-bunny", BUNNY.join("\n"));
      if (v.week) {
        const week = el("div", "bt-week");
        for (const d of v.week.days) week.append(el("span", "bt-day", `${d.label}
${d.date}`));
        bunny.style.gridColumn = String(v.week.today + 1);
        if (v.week.today === 6) bunny.classList.add("bt-last");
        week.append(bunny);
        art.append(el("div", "bt-season", v.week.name), week);
      } else art.append(bunny);
      const nodes = [];
      if (v.note) nodes.push(el("p", "bt-note", v.note));
      if (v.units.length) {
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
          Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(
            () => status.textContent = w.copied,
            () => status.textContent = w.copyFailed
          );
        };
        nodes.push(el("p", "bt-for", label), el("pre", "bt-anchors", text), button, status);
      }
      root2.replaceChildren(...nodes);
    }
    render();
    setInterval(render, 6e4);
    document.addEventListener("visibilitychange", render);
  }
  var root = document.getElementById("bunny-time");
  if (root) start(root);
})();
