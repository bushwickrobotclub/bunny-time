// Season 1 dates. Written out on purpose: nothing here is computed.
// Only the season's ends (solstice, equinox) are fixed; skips, hops and rest days are a choice.
import type { Calendar } from "../src/calendar.ts";

export const calendar: Calendar = {
  season: { number: 1, name: { en: "Winter 2027", es: "Invierno 2027" }, start: "2026-12-21", end: "2027-03-20" },
  skips: [
    { start: "2026-12-21", end: "2027-01-03", hops: ["2026-12-23", "2026-12-27", "2026-12-30", "2027-01-03"] },
    { start: "2027-01-04", end: "2027-01-17", hops: ["2027-01-06", "2027-01-10", "2027-01-13", "2027-01-17"] },
    { start: "2027-01-18", end: "2027-01-31", hops: ["2027-01-20", "2027-01-24", "2027-01-27", "2027-01-31"] },
    { start: "2027-02-01", end: "2027-02-14", hops: ["2027-02-03", "2027-02-07", "2027-02-10", "2027-02-14"] },
    { start: "2027-02-15", end: "2027-02-28", hops: ["2027-02-17", "2027-02-21", "2027-02-24", "2027-02-28"] },
    { start: "2027-03-01", end: "2027-03-14", hops: ["2027-03-03", "2027-03-07", "2027-03-10", "2027-03-14"] },
  ],
  rest: { start: "2027-03-15", end: "2027-03-20" },
};
