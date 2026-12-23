// bunny-time, AGPL-3.0-or-later. Source: https://github.com/bushwickrobotclub/bunny-time
"use strict";
(() => {
  // calendars/season.ts
  var calendar = {
    season: { number: 1, start: "2026-12-21", end: "2027-03-20" },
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
  var enDays = (d) => d === 1 ? "1 day" : `${d} days`;
  var esDays = (d) => d === 1 ? "1 día" : `${d} días`;
  var esLeft = (d) => d === 1 ? "queda 1 día" : `quedan ${d} días`;
  var words = {
    en: {
      weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
      dayNames: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      season: (n) => `Season ${n}`,
      skip: (n) => `Skip ${n}`,
      hop: (n) => `Hop ${n}`,
      span: (l, from, to, d) => `${l}: ${from} to ${to} · ${enDays(d)} left`,
      date: (w, d, m) => `${w} ${m} ${d}`,
      hopOn: (h, date, isToday) => `${h}: ${date}${isToday ? " · today!" : ""}`,
      nextHop: (date, n) => `next hop: ${date}, in ${enDays(n)}`,
      startsIn: (s, d) => `Season ${s} starts in ${enDays(d)}`,
      rest: "rest days: rest, vision, plan",
      after: (s) => `Season ${s} is complete. Season ${s + 1} isn't written yet.`,
      hopMark: "* = hop day",
      today: (date) => `today is ${date}`,
      hopDays: (dates) => `hop days this skip: ${dates}`,
      copy: "copy for the hop message",
      copyFor: (h, date) => `numbers for Hop ${h}, ${date}`,
      copied: "copied",
      copyFailed: "couldn't copy: select the text above",
      anchors: (s, sl, k, kl) => `🕐 Season ${s}: ${sl}d left · Skip ${k}: ${kl}d left`
    },
    es: {
      weekdays: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"],
      dayNames: ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"],
      months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
      season: (n) => `Temporada ${n}`,
      skip: (n) => `Skip ${n}`,
      hop: (n) => `Hop ${n}`,
      span: (l, from, to, d) => `${l}: del ${from} al ${to} · ${esLeft(d)}`,
      date: (w, d, m) => `${w} ${d} ${m}`,
      hopOn: (h, date, isToday) => `${h}: ${date}${isToday ? " · ¡hoy!" : ""}`,
      nextHop: (date, n) => `próximo hop: ${date}, en ${esDays(n)}`,
      startsIn: (s, d) => `La Temporada ${s} empieza en ${esDays(d)}`,
      rest: "días de descanso: descansar, imaginar, planear",
      after: (s) => `La Temporada ${s} terminó. La Temporada ${s + 1} todavía no está escrita.`,
      hopMark: "* = día de hop",
      today: (date) => `hoy es ${date}`,
      hopDays: (dates) => `días de hop de este skip: ${dates}`,
      copy: "copiar para el mensaje del hop",
      copyFor: (h, date) => `números para el Hop ${h}, ${date}`,
      copied: "copiado",
      copyFailed: "no se pudo copiar: selecciona el texto de arriba",
      anchors: (s, sl, k, kl) => `🕐 Temporada ${s}: ${esLeft(sl)} · Skip ${k}: ${esLeft(kl)}`
    }
  };

  // src/view.ts
  var BUNNY = [" (\\(\\", " (._.)", "c(___)"];
  var CELL = 4;
  var FACE = 3;
  function formatDate(w, iso) {
    const d = new Date(dayNumber(iso) * 864e5);
    return w.date(w.dayNames[(d.getUTCDay() + 6) % 7], d.getUTCDate(), w.months[d.getUTCMonth()]);
  }
  function path(w, span, hops, today) {
    const lines = [w.weekdays.map((d) => ` ${d} `).join("").trimEnd()];
    const first = dayNumber(span.start);
    const last = dayNumber(span.end);
    const monday = (new Date(first * 864e5).getUTCDay() + 6) % 7;
    for (let weekStart = first - monday; weekStart <= last; weekStart += 7) {
      let row = "";
      let under = -1;
      for (let col = 0; col < 7; col++) {
        const n = weekStart + col;
        const iso = isoFromDayNumber(n);
        if (n < first || n > last) row += " ".repeat(CELL);
        else row += " " + (String(Number(iso.slice(8))) + (hops.includes(iso) ? "*" : "")).padEnd(CELL - 1);
        if (iso === today) under = col;
      }
      lines.push(row.trimEnd());
      if (under >= 0) {
        const pad = " ".repeat(Math.max(0, under * CELL + 2 - FACE));
        lines.push(...BUNNY.map((l) => pad + l));
      }
    }
    return lines.join("\n");
  }
  function copyText(cal, s) {
    const n = s.next;
    if (!n) return null;
    return ["en", "es"].map((l) => words[l].anchors(cal.season.number, n.seasonLeft, n.skip, n.skipLeft)).join("\n");
  }
  function viewOn(cal, lang, today) {
    const w = words[lang];
    const s = stateOn(cal, today);
    const season = cal.season.number;
    const text = copyText(cal, s);
    const view = {
      title: w.season(season),
      lines: [],
      art: BUNNY.join("\n"),
      legend: null,
      spokenToday: w.today(formatDate(w, today)),
      copy: text && s.next ? { text, label: w.copyFor(s.next.hop, formatDate(w, s.next.date)) } : null
    };
    const short = (iso) => {
      const [, m, d] = iso.split("-").map(Number);
      return lang === "en" ? `${w.months[m - 1]} ${d}` : `${d} ${w.months[m - 1]}`;
    };
    const span = (label, x, left) => w.span(label, short(x.start), short(x.end), left);
    const upcoming = () => s.next ? [w.nextHop(formatDate(w, s.next.date), daysBetween(today, s.next.date))] : [];
    if (s.phase === "before") view.lines = [w.startsIn(season, s.startsIn), span(w.season(season), cal.season, daysBetween(today, cal.season.end))];
    else if (s.phase === "after") view.lines = [w.after(season)];
    else if (s.phase === "rest") {
      view.lines = [w.rest, span(w.season(season), cal.season, s.seasonLeft)];
      view.art = path(w, cal.rest, [], today);
    } else {
      view.title = [w.season(season), w.skip(s.skip), ...s.hop ? [w.hop(s.hop)] : []].join(" · ");
      const skip = cal.skips[s.skip - 1];
      view.lines = [
        span(w.season(season), cal.season, s.seasonLeft),
        span(w.skip(s.skip), skip, s.skipLeft),
        ...s.hop ? [w.hopOn(w.hop(s.hop), formatDate(w, skip.hops[s.hop - 1]), s.hopToday)] : [],
        ...s.hopToday ? [] : upcoming()
      ];
      view.art = path(w, skip, skip.hops, today);
      view.legend = w.hopMark;
      view.spokenToday += `. ${w.hopDays(skip.hops.map((h) => formatDate(w, h)).join(", "))}`;
    }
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
      const art = el("pre", "bt-art", v.art);
      art.setAttribute("aria-hidden", "true");
      const nodes = [
        el("h2", "bt-title", v.title),
        ...v.lines.map((l) => el("p", "bt-line", l)),
        el("p", "bt-sr", v.spokenToday),
        art
      ];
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
