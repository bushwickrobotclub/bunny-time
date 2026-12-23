// All wording, English and Spanish as equals. "jump / skip / hop" are labels, not keys.

export type Lang = "en" | "es";

export interface Words {
  weekdays: string[]; // Monday first
  months: string[];
  season: (n: number) => string;
  skip: (n: number) => string;
  hop: (n: number) => string;
  seasonLeft: (d: number) => string;
  skipLeft: (d: number) => string;
  date: (weekday: string, day: number, month: string) => string;
  hopToday: string;
  nextHop: (date: string, inDays: number) => string;
  startsIn: (season: number, d: number) => string;
  rest: string;
  after: (season: number) => string;
  hopMark: string;
  today: (date: string) => string;
  copy: string;
  copyFor: (hop: number, date: string) => string;
  copied: string;
  copyFailed: string;
  anchors: (season: number, seasonLeft: number, skip: number, skipLeft: number) => string;
}

const enDays = (d: number) => (d === 1 ? "1 day" : `${d} days`);
const esDays = (d: number) => (d === 1 ? "1 día" : `${d} días`);
const esLeft = (d: number) => (d === 1 ? "queda 1 día" : `quedan ${d} días`);

export const words: Record<Lang, Words> = {
  en: {
    weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    season: (n) => `Season ${n}`,
    skip: (n) => `Skip ${n}`,
    hop: (n) => `Hop ${n}`,
    seasonLeft: (d) => `${enDays(d)} left in the season`,
    skipLeft: (d) => `${enDays(d)} left in the skip`,
    date: (w, d, m) => `${w} ${m} ${d}`,
    hopToday: "hop today!",
    nextHop: (date, n) => `next hop: ${date}, in ${enDays(n)}`,
    startsIn: (s, d) => `Season ${s} starts in ${enDays(d)}`,
    rest: "rest days: rest, vision, plan",
    after: (s) => `Season ${s} is complete. Season ${s + 1} isn't written yet.`,
    hopMark: "* = hop day",
    today: (date) => `today is ${date}`,
    copy: "copy for the hop message",
    copyFor: (h, date) => `numbers for Hop ${h}, ${date}`,
    copied: "copied",
    copyFailed: "couldn't copy: select the text above",
    anchors: (s, sl, k, kl) => `🕐 Season ${s}: ${sl}d left · Skip ${k}: ${kl}d left`,
  },
  es: {
    weekdays: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"],
    months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    season: (n) => `Temporada ${n}`,
    skip: (n) => `Skip ${n}`,
    hop: (n) => `Hop ${n}`,
    seasonLeft: (d) => `${esLeft(d)} de temporada`,
    skipLeft: (d) => `${esLeft(d)} del skip`,
    date: (w, d, m) => `${w.toLowerCase()} ${d} ${m}`,
    hopToday: "¡hoy hay hop!",
    nextHop: (date, n) => `próximo hop: ${date}, en ${esDays(n)}`,
    startsIn: (s, d) => `La Temporada ${s} empieza en ${esDays(d)}`,
    rest: "días de descanso: descansar, imaginar, planear",
    after: (s) => `La Temporada ${s} terminó. La Temporada ${s + 1} todavía no está escrita.`,
    hopMark: "* = día de hop",
    today: (date) => `hoy es ${date}`,
    copy: "copiar para el mensaje del hop",
    copyFor: (h, date) => `números para el Hop ${h}, ${date}`,
    copied: "copiado",
    copyFailed: "no se pudo copiar: selecciona el texto de arriba",
    anchors: (s, sl, k, kl) => `🕐 Temporada ${s}: ${esLeft(sl)} · Skip ${k}: ${esLeft(kl)}`,
  },
};
