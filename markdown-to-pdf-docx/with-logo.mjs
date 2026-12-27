import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { exportProposal, ProposalError } from "./logo.mjs";

/** @param {string[]} args */
async function run([input, logo, extra]) {
  if (!input || !logo || extra !== undefined) {
    throw new ProposalError("Usage: node with-logo.mjs proposal.md logo.webp");
  }
  const bytes = await readFile(input);
  const source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const result = await exportProposal(source, basename(logo), await readFile(logo));

  const folder = await mkdtemp("review-");
  try {
    await writeFile(join(folder, "document.pdf"), result.pdf, { flag: "wx" });
    await writeFile(join(folder, "document.docx"), result.docx, { flag: "wx" });
  } catch (error) {
    await rm(folder, { recursive: true, force: true });
    throw error;
  }
  console.log(`Wrote document.pdf and document.docx in ${folder}/`);
}

try {
  await run(process.argv.slice(2));
} catch (error) {
  // Avoid printing paths, document excerpts or image URLs in a public error report.
  const reason = error instanceof Error && "code" in error ? error.code : undefined;
  if (error instanceof ProposalError) {
    console.error(error.message);
  } else if (reason === "ERR_ENCODING_INVALID_ENCODED_DATA") {
    console.error("The Markdown file must be UTF-8.");
  } else {
    const code =
      typeof reason === "string" && /^[A-Z0-9_]+$/.test(reason) ? reason : "EXPORT_FAILED";
    console.error(
      `Could not export the proposal (${code}). Check both files and the output folder.`,
    );
  }
  process.exitCode = 1;
}
