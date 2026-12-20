import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderDocuments } from "./render.mjs";

async function run() {
  const args = process.argv.slice(2);
  const proposal = args.length === 1 && args[0] === "proposal";
  const input = args.length === 2 && args[0] === "--input" ? args[1] : undefined;
  if (args.length && !proposal && !input) {
    console.error(
      'Usage: npm start | npm run proposal | node export.mjs --input "path/to/note.md"',
    );
    process.exitCode = 1;
    return;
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
}

try {
  await run();
} catch (error) {
  // A raw filesystem error can expose the source path in a public bug report.
  if (error?.code === "ERR_ENCODING_INVALID_ENCODED_DATA") {
    console.error("The Markdown file must be UTF-8.");
  } else if (error?.code === "IMAGE_ERROR") {
    console.error(
      "Check the image. For a local logo, use with-logo.mjs. The sample uses the bundled logo.",
    );
  } else if (error?.code === "ENOENT") {
    console.error("File not found. Check the input path relative to the current folder.");
  } else {
    console.error("Could not export. Check the Markdown file and output folder permissions.");
  }
  process.exitCode = 1;
}
