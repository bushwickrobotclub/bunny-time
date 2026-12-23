// Bundles the engine + calendar into dist/bunny-time.js (what a site embeds)
// and dist/{en,es}/index.html (the plain default page).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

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
const script = result.outputFiles[0]!.text;
if (script.toLowerCase().includes("</script")) throw new Error("bundle would break out of its <script> tag");

const page = readFileSync("default/page.html", "utf8");
for (const lang of ["en", "es"]) {
  mkdirSync(`dist/${lang}`, { recursive: true });
  writeFileSync(`dist/${lang}/index.html`, page.replace("{{lang}}", lang).replace("{{script}}", () => script));
}
writeFileSync("dist/bunny-time.js", script);
