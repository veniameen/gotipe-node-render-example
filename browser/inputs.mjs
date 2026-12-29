export const maxText = 64 * 1024;
export const maxLogo = 1024 * 1024;
export class InputError extends Error {}

export function checkText(source) {
  if (new TextEncoder().encode(source).length > maxText) {
    throw new InputError("Choose up to 64 KiB of Markdown.");
  }
  if (!source.trim()) throw new InputError("Open a Markdown file or enter some text first.");
  if (source.includes("\0")) throw new InputError("Use a UTF-8 text file without null bytes.");
}

export function readText(bytes) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new InputError("Save the Markdown file in UTF-8 and open it again.");
  }
  checkText(text);
  return text;
}

export function checkPng(bytes) {
  const header = [137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82];
  if (bytes.length > maxLogo || bytes.length < 33 || header.some((v, i) => bytes[i] !== v)) {
    throw new InputError("Choose a PNG logo up to 1 MiB.");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if ([view.getUint32(16), view.getUint32(20)].some((size) => size < 1 || size > 2048)) {
    throw new InputError("Resize the PNG to at most 2048 pixels on each side.");
  }
}
