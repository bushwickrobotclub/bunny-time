// The engine's date logic. Dates are plain "YYYY-MM-DD" strings; arithmetic is done in UTC,
// so a clock change can never shift a count. "Today" is the date where the visitor is.

import type { Lang } from "./words.ts";

export interface Span { start: string; end: string }
export interface Skip extends Span { hops: string[] }
export interface Calendar {
  season: Span & { number: number; name: Record<Lang, string> };
  skips: Skip[];
  rest: Span;
}

export interface NextHop {
  date: string;
  skip: number; // 1-based
  hop: number; // 1-based
  seasonLeft: number;
  skipLeft: number;
}

export type State =
  | { phase: "before"; startsIn: number; next: NextHop | null }
  | {
      phase: "skip";
      skip: number;
      hop: number | null; // latest check-in of this skip, null before the first
      hopToday: boolean;
      seasonLeft: number;
      skipLeft: number;
      next: NextHop | null;
    }
  | { phase: "rest"; seasonLeft: number; next: NextHop | null }
  | { phase: "after"; next: null };

const DAY = 86_400_000;

export function dayNumber(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!) / DAY;
}

export function isoFromDayNumber(n: number): string {
  return new Date(n * DAY).toISOString().slice(0, 10);
}

/** The calendar date on the visitor's own device. */
export function localIso(now: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export const daysBetween = (from: string, to: string): number => dayNumber(to) - dayNumber(from);

/** The next check-in on or after today, with the counts as of that day. */
export function nextHop(cal: Calendar, today: string): NextHop | null {
  for (const [s, skip] of cal.skips.entries()) {
    for (const [h, date] of skip.hops.entries()) {
      if (date >= today) {
        return {
          date,
          skip: s + 1,
          hop: h + 1,
          seasonLeft: daysBetween(date, cal.season.end),
          skipLeft: daysBetween(date, skip.end),
        };
      }
    }
  }
  return null;
}

export function stateOn(cal: Calendar, today: string): State {
  if (today > cal.season.end) return { phase: "after", next: null };
  const next = nextHop(cal, today);
  if (today < cal.season.start) return { phase: "before", startsIn: daysBetween(today, cal.season.start), next };
  const seasonLeft = daysBetween(today, cal.season.end);
  const i = cal.skips.findIndex((s) => today >= s.start && today <= s.end);
  if (i < 0) return { phase: "rest", seasonLeft, next };
  const skip = cal.skips[i]!;
  const done = skip.hops.filter((h) => h <= today).length;
  return {
    phase: "skip",
    skip: i + 1,
    hop: done || null,
    hopToday: skip.hops.includes(today),
    seasonLeft,
    skipLeft: daysBetween(today, skip.end),
    next,
  };
}
