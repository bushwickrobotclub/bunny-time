// Turns a date into what the page shows. No DOM in here, so it can be tested.
import { dayNumber, daysBetween, isoFromDayNumber, stateOn, type Calendar, type Span, type State } from "./calendar.ts";
import { words, type Lang, type Words } from "./words.ts";

export const BUNNY = [" (\\(\\", " (._.)", "c(___)"];
const CELL = 4; // characters per day
const FACE = 3; // column of the bunny's middle

export function formatDate(w: Words, iso: string): string {
  const d = new Date(dayNumber(iso) * 86_400_000);
  return w.date(w.dayNames[d.getUTCDay()]!, w.day(d.getUTCMonth() + 1, d.getUTCDate()));
}

/** Today's week, Sunday to Saturday, with the bunny under today. Days outside the span stay blank. */
export function path(w: Words, span: Span, hops: string[], today: string): string {
  const now = dayNumber(today);
  const sunday = now - new Date(now * 86_400_000).getUTCDay();
  let row = "";
  for (let n = sunday; n < sunday + 7; n++) {
    const iso = isoFromDayNumber(n);
    if (iso < span.start || iso > span.end) row += " ".repeat(CELL);
    else row += " " + (String(Number(iso.slice(8))) + (hops.includes(iso) ? "*" : "")).padEnd(CELL - 1);
  }
  const pad = " ".repeat(Math.max(0, (now - sunday) * CELL + 2 - FACE));
  const head = w.weekdays.map((d) => ` ${d} `).join("").trimEnd();
  return [head, row.trimEnd(), ...BUNNY.map((l) => pad + l)].join("\n");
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
    return w.day(m!, d!);
  };
  const span = (label: string, x: Span, left: number) => w.span(label, short(x.start), short(x.end), left);
  const hops = cal.skips.flatMap((x) => x.hops);
  const upcoming = () =>
    s.next ? [w.nextHop(formatDate(w, s.next.date), daysBetween(today, s.next.date))] : [];
  if (s.phase === "before") view.lines = [w.startsIn(season, s.startsIn), span(w.season(season), cal.season, daysBetween(today, cal.season.end))];
  else if (s.phase === "after") view.lines = [w.after(season)];
  else if (s.phase === "rest") {
    view.lines = [w.rest, span(w.season(season), cal.season, s.seasonLeft)];
    view.art = path(w, cal.season, hops, today);
    view.legend = w.hopMark;
  } else {
    view.title = [w.season(season), w.skip(s.skip), ...(s.hop ? [w.hop(s.hop)] : [])].join(" · ");
    const skip = cal.skips[s.skip - 1]!;
    view.lines = [
      span(w.season(season), cal.season, s.seasonLeft),
      span(w.skip(s.skip), skip, s.skipLeft),
      ...(s.hop ? [w.hopOn(w.hop(s.hop), formatDate(w, skip.hops[s.hop - 1]!), s.hopToday)] : []),
      ...(s.hopToday ? [] : upcoming()),
    ];
    view.art = path(w, cal.season, hops, today);
    view.legend = w.hopMark;
    const week = (iso: string) => dayNumber(iso) - new Date(dayNumber(iso) * 86_400_000).getUTCDay();
    const thisWeek = hops.filter((h) => week(h) === week(today)).map((h) => formatDate(w, h));
    view.spokenToday += `. ${w.hopDays(thisWeek.join(", "))}`;
  }
  return view;
}
