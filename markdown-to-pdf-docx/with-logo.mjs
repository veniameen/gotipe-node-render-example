import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { parseMarkdown } from "@gotipe/markdown";

class ProposalError extends Error {}

function rejectImage() {
  throw new ProposalError(
    "Put the logo on its own line. Use ./ followed by the exact logo filename.",
  );
}

async function exportProposal(source, name, bytes) {
  const { doc } = parseMarkdown(source);
  const editor = await createHeadlessEditor({ extensions: [] });
  try {
    editor.setContent(doc);
    let used = false;
    const options = {
      async resolveImage(src) {
        // Only the command line selects a file. Never open a path from the document.
        if (src !== `./${name}`) rejectImage();
        used = true;
        return bytes;
      },
    };
    const pdf = await exportToPdf(editor, { ...options, pageSize: "a4" });
    if (!used) rejectImage();
    const docx = await exportToDocx(editor, options);
    return { pdf, docx };
  } finally {
    editor.destroy();
  }
}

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
  if (error instanceof ProposalError) {
    console.error(error.message);
  } else if (error?.code === "ERR_ENCODING_INVALID_ENCODED_DATA") {
    console.error("The Markdown file must be UTF-8.");
  } else {
    const code = /^[A-Z0-9_]+$/.test(error?.code) ? error.code : "EXPORT_FAILED";
    console.error(
      `Could not export the proposal (${code}). Check both files and the output folder.`,
    );
  }
  process.exitCode = 1;
}
