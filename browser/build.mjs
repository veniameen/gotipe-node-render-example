import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { pagesMetadata } from "./pages.mjs";

const read = (file) => readFileSync(file, "utf8");
const { dependencies } = JSON.parse(read("package.json"));
const notices = [read("../LICENSE")];
for (const name of [...Object.keys(dependencies), "vite"]) {
  const root = `node_modules/${name}`;
  const { version, license } = JSON.parse(read(`${root}/package.json`));
  if (name.startsWith("@gotipe/") && (version !== dependencies[name] || license !== "MIT")) {
    throw new Error(`Check the published release of ${name}.`);
  }
  const files = [name === "vite" ? "LICENSE.md" : "LICENSE"];
  if (["@gotipe/markdown", "@gotipe/export-wasm"].includes(name)) {
    files.push("THIRD_PARTY_NOTICES.md");
    for (const dirent of readdirSync(`${root}/licenses`, { recursive: true, withFileTypes: true })) {
      if (dirent.isFile()) files.push(dirent.parentPath.slice(root.length + 1) + "/" + dirent.name);
    }
  }
  for (const path of files.sort()) {
    notices.push(`${name}@${version} / ${path}\n\n${read(`${root}/${path}`)}`);
  }
}

const config = {
  configFile: false,
  publicDir: false,
  base: "./",
  resolve: { alias: [{ find: /^@gotipe\/core$/, replacement: "@gotipe/core/js" }] },
  worker: { format: "es", rollupOptions: { output: { inlineDynamicImports: true } } },
  plugins: [{
    name: "export-notices",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "licenses.txt", source: notices.join("\n\n") });
    },
  }],
};

export function buildExporter(env, write = true) {
  return build({ ...config, build: { write }, plugins: [...config.plugins, pagesMetadata(env)] });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await buildExporter(process.env);
