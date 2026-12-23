// Turns a date into what the page shows. No DOM in here, so it can be tested.
import { dayNumber, daysBetween, isoFromDayNumber, stateOn, type Calendar, type Span, type State } from "./calendar.ts";
import { words, type Lang, type Words } from "./words.ts";

export const BUNNY = [" (\\(\\", " (._.)", "c(___)"];
const CELL = 4; // characters per day
const FACE = 3; // column of the bunny's middle

export function formatDate(w: Words, iso: string): string {
  const d = new Date(dayNumber(iso) * 86_400_000);
  return w.date(w.dayNames[d.getUTCDay()]!, d.getUTCDate(), w.months[d.getUTCMonth()]!);
}

/** Sunday-to-Saturday rows of day numbers, with the bunny under today. */
export function path(w: Words, span: Span, hops: string[], today: string): string {
  const lines = [w.weekdays.map((d) => ` ${d} `).join("").trimEnd()];
  const first = dayNumber(span.start);
  const last = dayNumber(span.end);
  const lead = new Date(first * 86_400_000).getUTCDay(); // days back to Sunday
  for (let weekStart = first - lead; weekStart <= last; weekStart += 7) {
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

/** The bilingual time anchors for the next hop (today's, if today is a hop). */
export function copyText(cal: Calendar, s: State): string | null {
  const n = s.next;
  if (!n) return null;
  return (["en", "es"] as const)
    .map((l) => words[l].anchors(cal.season.number, n.seasonLeft, n.skip, n.skipLeft))
    .join("\n");
}

export interface View {
  title: string;
  lines: string[];
  art: string;
  legend: string | null;
  spokenToday: string;
  copy: { text: string; label: string } | null;
}

export function viewOn(cal: Calendar, lang: Lang, today: string): View {
  const w = words[lang];
  const s = stateOn(cal, today);
  const season = cal.season.number;
  const text = copyText(cal, s);
  const view: View = {
    title: w.season(season),
    lines: [],
    art: BUNNY.join("\n"),
    legend: null,
    spokenToday: w.today(formatDate(w, today)),
    copy: text && s.next ? { text, label: w.copyFor(s.next.hop, formatDate(w, s.next.date)) } : null,
  };
  const short = (iso: string) => {
    const [, m, d] = iso.split("-").map(Number);
    return lang === "en" ? `${w.months[m! - 1]} ${d}` : `${d} ${w.months[m! - 1]}`;
  };
  const span = (label: string, x: Span, left: number) => w.span(label, short(x.start), short(x.end), left);
  const upcoming = () =>
    s.next ? [w.nextHop(formatDate(w, s.next.date), daysBetween(today, s.next.date))] : [];
  if (s.phase === "before") view.lines = [w.startsIn(season, s.startsIn), span(w.season(season), cal.season, daysBetween(today, cal.season.end))];
  else if (s.phase === "after") view.lines = [w.after(season)];
  else if (s.phase === "rest") {
    view.lines = [w.rest, span(w.season(season), cal.season, s.seasonLeft)];
    view.art = path(w, cal.rest, [], today);
  } else {
    view.title = [w.season(season), w.skip(s.skip), ...(s.hop ? [w.hop(s.hop)] : [])].join(" · ");
    const skip = cal.skips[s.skip - 1]!;
    view.lines = [
      span(w.season(season), cal.season, s.seasonLeft),
      span(w.skip(s.skip), skip, s.skipLeft),
      ...(s.hop ? [w.hopOn(w.hop(s.hop), formatDate(w, skip.hops[s.hop - 1]!), s.hopToday)] : []),
      ...(s.hopToday ? [] : upcoming()),
    ];
    view.art = path(w, skip, skip.hops, today);
    view.legend = w.hopMark;
    view.spokenToday += `. ${w.hopDays(skip.hops.map((h) => formatDate(w, h)).join(", "))}`;
  }
  return view;
}
