import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { parseMarkdown } from "@gotipe/markdown";
import { matchesLogo } from "./logo-reference.mjs";

export class ProposalError extends Error {}

function rejectImage() {
  throw new ProposalError(
    "Put the logo on its own line. Use the exact logo filename with or without ./ at the start.",
  );
}

/** @param {string} source @param {string} name @param {Buffer} bytes */
export async function exportProposal(source, name, bytes) {
  const { doc } = parseMarkdown(source);
  const editor = await createHeadlessEditor({ extensions: [] });
  try {
    editor.setContent(doc);
    let used = false;
    const options = {
      async resolveImage(/** @type {string} */ src) {
        // Only the command line selects a file. Never open a path from the document.
        if (!matchesLogo(src, name)) rejectImage();
        used = true;
        return bytes;
      },
    };
    const pdf = await exportToPdf(editor, { ...options, pageSize: "a4" });
    if (!used) rejectImage();
    used = false;
    const docx = await exportToDocx(editor, options);
    if (!used) rejectImage();
    return { pdf, docx };
  } finally {
    editor.destroy();
  }
}
