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

/** Today's week, Sunday to Saturday, under its season's name, with the bunny under today. Days outside the span stay blank. */
export function path(w: Words, name: string, span: Span, hops: string[], today: string): string {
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
  const caption = " ".repeat(Math.max(0, Math.floor((head.length + 1 - name.length) / 2))) + name;
  return [caption, head, row.trimEnd(), ...BUNNY.map((l) => pad + l)].join("\n");
}

/** The bilingual time anchors for the next hop (today's, if today is a hop). */
export function copyText(cal: Calendar, s: State): string | null {
  const n = s.next;
  if (!n) return null;
  return (["en", "es"] as const)
    .map((l) => words[l].anchors(n.skip, n.skipLeft, cal.season.number, n.seasonLeft))
    .join("\n");
}

/** One of hop, skip, jump: its name, its date or dates, and how long until or left. */
export interface Unit {
  name: string;
  dates: string;
  when: string;
}

export interface View {
  note: string | null;
  units: Unit[]; // smallest first
  art: string;
  legend: string | null;
  spokenToday: string;
  copy: { text: string; label: string } | null;
}

export function viewOn(cal: Calendar, lang: Lang, today: string): View {
  const w = words[lang];
  const s = stateOn(cal, today);
  const { number, name } = cal.season;
  const text = copyText(cal, s);
  const view: View = {
    note: null,
    units: [],
    art: BUNNY.join("\n"),
    legend: null,
    spokenToday: w.today(formatDate(w, today)),
    copy: text && s.next ? { text, label: w.copyFor(s.next.hop, formatDate(w, s.next.date)) } : null,
  };
  if (s.phase === "after") return { ...view, note: w.after(number) };

  const short = (iso: string) => {
    const [, m, d] = iso.split("-").map(Number);
    return w.day(m!, d!);
  };
  const interval = (label: string, x: Span, when: string): Unit => ({ name: label, dates: w.range(short(x.start), short(x.end)), when });
  if (s.phase === "before") return { ...view, units: [interval(w.season(number), cal.season, w.inDays(s.startsIn))] };

  const jump = interval(w.season(number), cal.season, w.left(s.seasonLeft));
  const hops = cal.skips.flatMap((x) => x.hops);
  view.art = path(w, name[lang], cal.season, hops, today);
  view.legend = w.hopMark;
  view.spokenToday = `${name[lang]}. ${view.spokenToday}`;
  if (s.phase === "rest") return { ...view, note: w.rest, units: [jump] };

  // The hop is today's, or else the next one.
  if (s.next) {
    const when = s.hopToday ? w.hopToday : w.inDays(daysBetween(today, s.next.date));
    view.units.push({ name: w.hop(s.next.hop), dates: formatDate(w, s.next.date), when });
  }
  view.units.push(interval(w.skip(s.skip), cal.skips[s.skip - 1]!, w.left(s.skipLeft)), jump);
  const week = (iso: string) => dayNumber(iso) - new Date(dayNumber(iso) * 86_400_000).getUTCDay();
  const thisWeek = hops.filter((h) => week(h) === week(today)).map((h) => formatDate(w, h));
  view.spokenToday += `. ${w.hopDays(thisWeek.join(", "))}`;
  return view;
}
