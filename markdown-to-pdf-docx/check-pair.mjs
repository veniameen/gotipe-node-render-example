import { readFile, stat } from "node:fs/promises";
import { basename } from "node:path";
import { exportProposal, ProposalError } from "./logo.mjs";
import { renderDocuments } from "./render.mjs";

const usage = [
  "Usage: node check-pair.mjs <pdf> <docx> <source>",
  "Source: note | proposal | --input <markdown> | --logo <markdown> <image>",
].join("\n");

/** @param {string | URL} path */
async function read(path) {
  if (!(await stat(path)).isFile()) throw new Error("Expected a file");
  return readFile(path);
}

/** @param {string | URL} path */
async function markdown(path) {
  return new TextDecoder("utf-8", { fatal: true }).decode(await read(path));
}

/** @param {string[]} args */
async function render(args) {
  const [mode, input, image] = args;
  if (args.length === 1 && (mode === "note" || mode === "proposal")) {
    const source = await markdown(new URL(`./${mode}.md`, import.meta.url));
    return renderDocuments(source, mode === "proposal" ? new URL(".", import.meta.url) : undefined);
  }
  if (args.length === 2 && mode === "--input" && input) {
    return renderDocuments(await markdown(input));
  }
  if (args.length === 3 && mode === "--logo" && input && image) {
    return exportProposal(await markdown(input), basename(image), await read(image));
  }
  throw new ProposalError(usage);
}

/** @param {string[]} files */
async function check([pdfPath, docxPath, ...args]) {
  if (!pdfPath || !docxPath) throw new ProposalError(usage);
  // Treat the supplied pair as opaque bytes. Never open a Word document or follow its links.
  const expected = await render(args);
  const pdf = (await read(pdfPath)).equals(expected.pdf);
  const docx = (await read(docxPath)).equals(expected.docx);
  console.log(`PDF: ${pdf ? "MATCH" : "REVIEW"}`);
  console.log(`DOCX: ${docx ? "MATCH" : "REVIEW"}`);
  if (!pdf || !docx) {
    console.log(
      "Bytes differ from a fresh export. Check the source, settings and any manual edits.",
    );
    process.exitCode = 1;
  }
}

try {
  await check(process.argv.slice(2));
} catch (error) {
  // File errors can include the private path. Never print the raw exception.
  const reason = error instanceof Error && "code" in error ? error.code : undefined;
  if (error instanceof ProposalError) {
    console.error(error.message);
  } else if (reason === "ERR_ENCODING_INVALID_ENCODED_DATA") {
    console.error("The Markdown file must be UTF-8.");
  } else if (reason === "IMAGE_ERROR") {
    console.error(
      "Check the image. For a local logo, use --logo with the Markdown and image files.",
    );
  } else {
    console.error("Could not compare. Check the exported files and source inputs.");
  }
  process.exitCode = 2;
}
