import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderDocuments } from "./render.mjs";

const args = process.argv.slice(2);
const proposal = args.length === 1 && args[0] === "proposal";
const input = args.length === 2 && args[0] === "--input" ? args[1] : undefined;
if (args.length && !proposal && !input) {
  throw new Error('Usage: npm start | npm run proposal | npm start -- --input "path/to/note.md"');
}

const name = input ? "document" : proposal ? "proposal" : "note";
const path = input ?? new URL(`./${name}.md`, import.meta.url);
const source = new TextDecoder("utf-8", { fatal: true }).decode(await readFile(path));
const { pdf, docx } = await renderDocuments(
  source,
  proposal ? new URL(".", import.meta.url) : undefined,
);

const folder = await mkdtemp("review-");
try {
  await writeFile(join(folder, `${name}.pdf`), pdf, { flag: "wx" });
  await writeFile(join(folder, `${name}.docx`), docx, { flag: "wx" });
} catch (error) {
  await rm(folder, { recursive: true, force: true });
  throw error;
}
console.log(`Wrote ${name}.pdf and ${name}.docx in ${folder}/`);
