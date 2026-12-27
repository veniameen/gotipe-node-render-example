import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { parseMarkdown } from "@gotipe/markdown";

export class ProposalError extends Error {}

function rejectImage() {
  throw new ProposalError(
    "Put the logo on its own line. Use ./ followed by the exact logo filename.",
  );
}

export async function exportProposal(source, name, bytes) {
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
