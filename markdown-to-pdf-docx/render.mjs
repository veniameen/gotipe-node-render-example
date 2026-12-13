import { readFile } from "node:fs/promises";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { parseMarkdown } from "@gotipe/markdown";

/** @param {string} source @param {URL} [logoDirectory] */
export async function renderDocuments(source, logoDirectory) {
  const { doc } = parseMarkdown(source);
  const editor = await createHeadlessEditor({ extensions: [] });

  try {
    editor.setContent(doc);
    const options = logoDirectory
      ? {
          title: "North Pier sign survey",
          async resolveImage(/** @type {string} */ src) {
            if (src !== "./gotipe-logo-64.webp") {
              throw new Error("The proposal only supports the bundled logo.");
            }
            return readFile(new URL("./gotipe-logo-64.webp", logoDirectory));
          },
        }
      : { title: "Markdown review" };
    const pdf = await exportToPdf(editor, {
      ...options,
      pageSize: "letter",
      fontSize: logoDirectory ? 11 : 12,
      lang: "en-US",
    });
    const docx = await exportToDocx(editor, options);
    return { pdf, docx };
  } finally {
    editor.destroy();
  }
}
