import { createHeadlessEditor } from "@gotipe/core/server";
import { parseMarkdown } from "@gotipe/markdown";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { matchesLogo } from "../markdown-to-pdf-docx/logo-reference.mjs";
import { checkText, InputError } from "./inputs.mjs";

export const logoHint =
  "Select one PNG and put ![Logo](./logo.png) on its own line with the exact filename. Remote images are unavailable.";

export async function makePair(source, logo) {
  checkText(source);
  const { doc } = parseMarkdown(source);
  const stack = [...doc.blocks];
  const images = [];
  while (stack.length) {
    const block = stack.pop();
    if (block.type === "image") images.push(block.attrs.src);
    if (block.children) stack.push(...block.children);
  }
  if (images.length !== (logo ? 1 : 0) || (logo && !matchesLogo(images[0], logo.name))) {
    throw new InputError(logoHint);
  }
  const editor = await createHeadlessEditor({ extensions: [] });
  try {
    editor.setContent(doc);
    let used = false;
    const options = {
      async resolveImage(src) {
        if (!logo || !matchesLogo(src, logo.name)) throw new InputError(logoHint);
        used = true;
        return logo.bytes;
      },
    };
    const pdf = await exportToPdf(editor, { ...options, pageSize: "a4" });
    if (logo && !used) throw new InputError(logoHint);
    used = false;
    const docx = await exportToDocx(editor, options);
    if (logo && !used) throw new InputError(logoHint);
    return { pdf, docx };
  } finally {
    editor.destroy();
  }
}
