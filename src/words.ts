// All wording, English and Spanish as equals. "jump / skip / hop" are labels, not keys.

export type Lang = "en" | "es";

export interface Words {
  weekdays: string[]; // Sunday first
  dayNames: string[]; // Sunday first, for sentences
  season: (n: number) => string;
  skip: (n: number) => string;
  hop: (n: number) => string;
  span: (label: string, from: string, to: string, d: number) => string;
  day: (month: number, day: number) => string; // short date; Spanish names the month, so it can't be misread in the US
  date: (weekday: string, day: string) => string;
  hopOn: (hop: string, date: string, isToday: boolean) => string;
  nextHop: (date: string, inDays: number) => string;
  startsIn: (season: number, d: number) => string;
  rest: string;
  after: (season: number) => string;
  hopMark: string;
  today: (date: string) => string;
  hopDays: (dates: string) => string;
  copy: string;
  copyFor: (hop: number, date: string) => string;
  copied: string;
  copyFailed: string;
  anchors: (season: number, seasonLeft: number, skip: number, skipLeft: number) => string;
}

const esMonths = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const enDays = (d: number) => (d === 1 ? "1 day" : `${d} days`);
const esDays = (d: number) => (d === 1 ? "1 día" : `${d} días`);
const esLeft = (d: number) => (d === 1 ? "queda 1 día" : `quedan ${d} días`);

export const words: Record<Lang, Words> = {
  en: {
    weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    dayNames: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    season: (n) => `Season ${n}`,
    skip: (n) => `Skip ${n}`,
    hop: (n) => `Hop ${n}`,
    span: (l, from, to, d) => `${l}: ${from}-${to} · ${d}d left`,
    day: (m, d) => `${m}/${d}`,
    date: (w, d) => `${w} ${d}`,
    hopOn: (h, date, isToday) => `${h}: ${date}${isToday ? " · today!" : ""}`,
    nextHop: (date, n) => `next hop: ${date}, in ${enDays(n)}`,
    startsIn: (s, d) => `Season ${s} starts in ${enDays(d)}`,
    rest: "rest days: rest, vision, plan",
    after: (s) => `Season ${s} is complete. Season ${s + 1} isn't written yet.`,
    hopMark: "* = hop day",
    today: (date) => `today is ${date}`,
    hopDays: (dates) => `hop days this week: ${dates}`,
    copy: "copy for the hop message",
    copyFor: (h, date) => `numbers for Hop ${h}, ${date}`,
    copied: "copied",
    copyFailed: "couldn't copy: select the text above",
    anchors: (s, sl, k, kl) => `🕐 Season ${s}: ${sl}d left · Skip ${k}: ${kl}d left`,
  },
  es: {
    weekdays: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"],
    dayNames: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
    season: (n) => `Temporada ${n}`,
    skip: (n) => `Skip ${n}`,
    hop: (n) => `Hop ${n}`,
    span: (l, from, to, d) => `${l}: ${from}-${to} · ${d === 1 ? "queda" : "quedan"} ${d}d`,
    day: (m, d) => `${d} ${esMonths[m - 1]}`,
    date: (w, d) => `${w} ${d}`,
    hopOn: (h, date, isToday) => `${h}: ${date}${isToday ? " · ¡hoy!" : ""}`,
    nextHop: (date, n) => `próximo hop: ${date}, en ${esDays(n)}`,
    startsIn: (s, d) => `La Temporada ${s} empieza en ${esDays(d)}`,
    rest: "días de descanso: descansar, imaginar, planear",
    after: (s) => `La Temporada ${s} terminó. La Temporada ${s + 1} todavía no está escrita.`,
    hopMark: "* = día de hop",
    today: (date) => `hoy es ${date}`,
    hopDays: (dates) => `días de hop de esta semana: ${dates}`,
    copy: "copiar para el mensaje del hop",
    copyFor: (h, date) => `números para el Hop ${h}, ${date}`,
    copied: "copiado",
    copyFailed: "no se pudo copiar: selecciona el texto de arriba",
    anchors: (s, sl, k, kl) => `🕐 Temporada ${s}: ${esLeft(sl)} · Skip ${k}: ${esLeft(kl)}`,
  },
};
