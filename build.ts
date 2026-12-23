// Bundles the engine + calendar into dist/bunny-time.js (what a site embeds)
// and dist/{en,es}/index.html (the plain default page).
//   node build.ts [--shell <dir with en.html + es.html>] [--out <dir>]
// A shell is a whole page with {{script}} where the bundle goes (and optionally {{lang}}, {{version}}).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { build } from "esbuild";

const { values: args } = parseArgs({ options: { shell: { type: "string" }, out: { type: "string", default: "dist" } } });

const result = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  format: "iife",
  target: "es2020",
  charset: "utf8",
  legalComments: "none",
  banner: { js: "// bunny-time, AGPL-3.0-or-later. Source: https://github.com/bushwickrobotclub/bunny-time" },
  write: false,
});
const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const script = result.outputFiles[0]!.text;
if (script.toLowerCase().includes("</script")) throw new Error("bundle would break out of its <script> tag");

for (const lang of ["en", "es"]) {
  const page = readFileSync(args.shell ? `${args.shell}/${lang}.html` : "default/page.html", "utf8");
  if (!page.includes("{{script}}")) throw new Error(`the ${lang} shell has no {{script}}`);
  mkdirSync(`${args.out}/${lang}`, { recursive: true });
  writeFileSync(`${args.out}/${lang}/index.html`, page.replaceAll("{{lang}}", lang).replaceAll("{{version}}", version).replace("{{script}}", () => script));
}
writeFileSync(`${args.out}/bunny-time.js`, script);
