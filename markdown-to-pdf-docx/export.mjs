import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderDocuments } from "./render.mjs";

const proposal = process.argv[2] === "proposal";
const name = proposal ? "proposal" : "note";
const source = await readFile(new URL(`./${name}.md`, import.meta.url), "utf8");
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
