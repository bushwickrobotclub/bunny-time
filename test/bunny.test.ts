import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { calendar as cal } from "../calendars/season.ts";
import { dayNumber, isoFromDayNumber, localIso, nextHop, stateOn } from "../src/calendar.ts";
import { BUNNY, copyText, path, viewOn } from "../src/view.ts";
import { words } from "../src/words.ts";

const weekday = (iso: string) => new Date(dayNumber(iso) * 86_400_000).getUTCDay();
const after = (iso: string, n = 1) => isoFromDayNumber(dayNumber(iso) + n);
const inSkip = (today: string) => {
  const s = stateOn(cal, today);
  assert.equal(s.phase, "skip", today);
  return s as Extract<typeof s, { phase: "skip" }>;
};

test("config: skips are contiguous 14-day Monday-Sunday runs, hops on their Wed and Sun", () => {
  let expected = cal.season.start;
  for (const skip of cal.skips) {
    assert.equal(skip.start, expected);
    assert.equal(dayNumber(skip.end) - dayNumber(skip.start), 13);
    assert.equal(weekday(skip.start), 1);
    assert.equal(weekday(skip.end), 0);
    assert.deepEqual(skip.hops.map(weekday), [3, 0, 3, 0]);
    for (const h of skip.hops) assert.ok(h >= skip.start && h <= skip.end, h);
    expected = after(skip.end);
  }
  assert.equal(cal.rest.start, expected);
  assert.equal(cal.rest.end, cal.season.end);
});

test("days left match the hop messages", () => {
  const first = inSkip("2026-12-23");
  assert.deepEqual([first.seasonLeft, first.skipLeft, first.hop, first.hopToday], [87, 11, 1, true]);
  const second = inSkip("2026-12-27");
  assert.deepEqual([second.seasonLeft, second.skipLeft, second.hop], [83, 7, 2]);
});

test("every skip edge", () => {
  cal.skips.forEach((skip, i) => {
    assert.equal(inSkip(skip.start).skip, i + 1);
    assert.equal(inSkip(skip.start).skipLeft, 13);
    assert.equal(inSkip(skip.start).hop, null);
    assert.equal(inSkip(skip.end).skip, i + 1);
    assert.equal(inSkip(skip.end).skipLeft, 0);
    assert.equal(inSkip(skip.end).hop, 4);
  });
});

test("every hop day, and the day after it", () => {
  cal.skips.forEach((skip, i) => {
    skip.hops.forEach((date, h) => {
      const s = inSkip(date);
      assert.deepEqual([s.skip, s.hop, s.hopToday, s.next?.date], [i + 1, h + 1, true, date]);
      assert.notEqual(nextHop(cal, after(date))?.date, date);
    });
  });
});

test("before the start, rest days, after the end", () => {
  const before = stateOn(cal, "2026-12-20");
  assert.equal(before.phase, "before");
  assert.equal(before.phase === "before" && before.startsIn, 1);
  assert.equal(before.next?.date, "2026-12-23");
  for (let d = cal.rest.start; d <= cal.rest.end; d = after(d)) {
    const s = stateOn(cal, d);
    assert.equal(s.phase, "rest", d);
    assert.equal(s.next, null);
    assert.equal(copyText(cal, s), null);
  }
  assert.equal(stateOn(cal, "2027-03-21").phase, "after");
  assert.equal(viewOn(cal, "en", "2027-03-21").art, BUNNY.join("\n"));
  assert.equal(viewOn(cal, "en", "2027-03-21").copy, null);
});

test("counts do not drift across the 2027-03-14 clock change", () => {
  assert.equal(inSkip("2027-03-13").seasonLeft, 7);
  assert.equal(inSkip("2027-03-14").seasonLeft, 6);
  assert.equal(dayNumber("2027-03-15") - dayNumber("2027-03-13"), 2);
});

test("today is the visitor's date, wherever they are", () => {
  const was = process.env.TZ;
  const instant = new Date("2026-12-24T04:30:00Z");
  const at = (tz: string) => {
    process.env.TZ = tz;
    return localIso(instant);
  };
  try {
    assert.equal(at("America/New_York"), "2026-12-23");
    assert.equal(at("America/Los_Angeles"), "2026-12-23");
    assert.equal(at("Asia/Tokyo"), "2026-12-24");
    assert.equal(at("UTC"), "2026-12-24");
    process.env.TZ = "America/New_York";
    assert.equal(localIso(new Date("2027-03-14T23:59:00-04:00")), "2027-03-14");
    assert.equal(localIso(new Date("2027-03-15T00:01:00-04:00")), "2027-03-15");
  } finally {
    if (was === undefined) delete process.env.TZ;
    else process.env.TZ = was;
  }
});

test("copy text: next hop's numbers, today's on a hop day, EN then ES", () => {
  const hop2 =
    "🕐 Skip 1: 7d left · Jump 1: 83d left\n🕐 Skip 1: quedan 7 días · Jump 1: quedan 83 días";
  assert.equal(copyText(cal, stateOn(cal, "2026-12-24")), hop2);
  assert.equal(copyText(cal, stateOn(cal, "2026-12-27")), hop2);
  assert.equal(
    copyText(cal, stateOn(cal, "2027-01-04")),
    "🕐 Skip 2: 11d left · Jump 1: 73d left\n🕐 Skip 2: quedan 11 días · Jump 1: quedan 73 días",
  );
});

test("the bunny is exactly hers, and sits under today", () => {
  assert.deepEqual(BUNNY, [" (\\(\\", " (._.)", "c(___)"]);
  const hops = cal.skips.flatMap((x) => x.hops);
  assert.equal(
    path(words.en, "Winter 2027", cal.season, hops, "2026-12-23"),
    [
      "        Winter 2027",
      " Su  Mo  Tu  We  Th  Fr  Sa",
      "     21  22  23* 24  25  26",
      "            (\\(\\",
      "            (._.)",
      "           c(___)",
    ].join("\n"),
  );
  // The next week replaces it, across the skip and year boundary.
  assert.equal(path(words.en, "Winter 2027", cal.season, hops, "2027-01-03").split("\n")[2], " 3*  4   5   6*  7   8   9");
});

test("path stays narrow enough for a phone, in both languages, every day", () => {
  for (let d = "2026-12-20"; d <= "2027-03-21"; d = after(d)) {
    for (const lang of ["en", "es"] as const) {
      const v = viewOn(cal, lang, d);
      for (const line of v.art.split("\n")) assert.ok(line.length <= 30, `${d} ${line}`);
      assert.equal(v.art.split("\n").filter((l) => l.includes("c(___)")).length, 1, d);
    }
  }
});

const units = (lang: "en" | "es", d: string) => viewOn(cal, lang, d).units.map((u) => [u.name, u.dates, u.when].join(" | "));

test("hop, skip, jump: smallest first, with dates and time left", () => {
  assert.deepEqual(units("en", "2026-12-27"), ["Hop 2 | Sun 12/27 | today!", "Skip 1 | 12/21–1/3 | 7d left", "Jump 1 | 12/21–3/20 | 83d left"]);
  assert.deepEqual(units("es", "2026-12-27"), ["Hop 2 | dom 27 dic | ¡hoy!", "Skip 1 | 21 dic–3 ene | quedan 7d", "Jump 1 | 21 dic–20 mar | quedan 83d"]);
});

test("between hops, the hop is the next one", () => {
  assert.equal(units("en", "2026-12-28")[0], "Hop 3 | Wed 12/30 | in 2 days");
  assert.equal(units("es", "2026-12-29")[0], "Hop 3 | mié 30 dic | en 1 día");
  // First day of a skip, and its last: the hop is today's, the skip has 0 days left.
  assert.deepEqual(units("en", "2027-01-04").slice(0, 2), ["Hop 1 | Wed 1/6 | in 2 days", "Skip 2 | 1/4–1/17 | 13d left"]);
  assert.deepEqual(units("en", "2027-01-17").slice(0, 2), ["Hop 4 | Sun 1/17 | today!", "Skip 2 | 1/4–1/17 | 0d left"]);
});

test("before, rest and after have no hop or skip", () => {
  assert.deepEqual(units("en", "2026-12-18"), ["Jump 1 | 12/21–3/20 | in 3 days"]);
  assert.deepEqual(units("es", "2027-03-19"), ["Jump 1 | 21 dic–20 mar | queda 1d"]);
  assert.equal(viewOn(cal, "en", "2027-03-15").note, words.en.rest);
  assert.deepEqual(units("en", "2027-03-21"), []);
  assert.equal(viewOn(cal, "en", "2027-03-21").note, words.en.after(1));
});

test("the season's name is above the week, in the page's language", () => {
  assert.equal(viewOn(cal, "en", "2027-03-16").art.split("\n")[0]!.trim(), "Winter 2027");
  assert.equal(viewOn(cal, "es", "2026-12-27").art.split("\n")[0]!.trim(), "Invierno 2027");
});

test("the engine has no club in it", () => {
  for (const file of readdirSync("src")) {
    assert.doesNotMatch(readFileSync(`src/${file}`, "utf8"), /bushwick|robot|brc|\b20\d\d-\d\d-\d\d\b/i, file);
  }
});

test("the committed dist/ is what the sources build", () => {
  const out = mkdtempSync(`${tmpdir()}/bunny-`);
  try {
    execFileSync(process.execPath, ["build.ts", "--out", out]);
    for (const f of ["bunny-time.js", "en/index.html", "es/index.html"]) {
      assert.equal(readFileSync(`dist/${f}`, "utf8"), readFileSync(`${out}/${f}`, "utf8"), f);
    }
  } finally {
    rmSync(out, { recursive: true });
  }
});

test("the version has a changelog entry and shows on the page", () => {
  const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
  assert.match(readFileSync("CHANGELOG.md", "utf8"), new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\]`, "m"));
  assert.ok(readFileSync("dist/en/index.html", "utf8").includes(`<small>${version}</small>`));
});
