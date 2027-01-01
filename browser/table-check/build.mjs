import { build } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { isBuiltin } from "node:module";
import { join } from "node:path";

const { output } = await build({
  configFile: false,
  publicDir: false,
  ssr: { noExternal: ["@gotipe/markdown", "@gotipe/core"] },
  build: {
    ssr: "table-check/run.mjs",
    write: false,
    minify: false,
    target: "node24",
    rollupOptions: { output: { format: "es", inlineDynamicImports: true } },
  },
});
const [entry] = output;
if (output.length !== 1 || entry.type !== "chunk" || entry.dynamicImports.length ||
    !entry.imports.every(isBuiltin)) throw new Error("The offline command must be self-contained.");
const sources = Object.keys(entry.modules).filter((key) => key.includes("node_modules/"));
for (const name of ["core", "markdown"]) {
  if (!sources.some((key) => key.includes("/@gotipe/" + name + "/"))) {
    throw new Error("Missing " + name);
  }
}
if (sources.some((key) => !/\/@gotipe\/(core|markdown)\//.test(key))) {
  throw new Error("Unexpected module in the table check.");
}

const name = "gotipe-table-check.zip";
const dir = import.meta.dirname;
const out = join(dir, "..", "dist");
mkdirSync(out, { recursive: true });
execFileSync("python3", [join(dir, "bundle.py"), join(out, name)], { input: entry.code });
const sha = createHash("sha256").update(readFileSync(join(out, name))).digest("hex");
writeFileSync(join(out, name + ".sha256"), sha + "  " + name + "\n");
console.log("Table checker", sha);
