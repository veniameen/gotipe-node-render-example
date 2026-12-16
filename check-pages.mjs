import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { comparePages } from "./page-bounds.mjs";

function extract(pdf, crop) {
  const args = ["-tsv", "-enc", "UTF-8", "-", "-"];
  if (crop) args.unshift("-cropbox");
  const result = spawnSync("pdftotext", args, {
    input: pdf,
    maxBuffer: 16 * 1024 * 1024,
    timeout: 30000,
  });
  // Poppler diagnostics can include document data. Never copy them to a report.
  if (result.error || result.status !== 0 || result.stderr.length) {
    throw new Error("Extraction failed.", { cause: result.error });
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(result.stdout);
}

function check(file) {
  const info = statSync(file);
  if (!info.isFile() || info.size > 16 * 1024 * 1024) {
    console.error("Choose a regular PDF file up to 16 MiB.");
    return 2;
  }
  // Both passes must read the same PDF even if another tool exports a new copy.
  const pdf = readFileSync(file);
  const pages = comparePages(extract(pdf, false), extract(pdf, true));
  for (const [i, page] of pages.entries()) {
    if (page.status === "OK") continue;
    const reasons = [];
    if (page.status === "UNKNOWN") reasons.push("No measurable words");
    if (page.changed) reasons.push("Words differ between MediaBox and CropBox");
    if (page.edges.length) reasons.push("Word boxes outside the CropBox: " + page.edges.join(", "));
    console.log(`${page.status} page ${i + 1}: ${reasons.join(". ")}.`);
  }
  if (pages.some((p) => p.status === "UNKNOWN")) return 2;
  if (pages.some((p) => p.status === "REVIEW")) return 1;
  const count = pages.length === 1 ? "1 page" : `${pages.length} pages`;
  console.log(`OK on ${count}. Matching words fit inside the CropBox. Check the rendered pages too.`);
  return 0;
}

const [file, ...extra] = process.argv.slice(2);
if (!file || extra.length) {
  console.error("Usage: node check-pages.mjs path/to/document.pdf");
  process.exitCode = 2;
} else {
  try {
    process.exitCode = check(file);
  } catch (error) {
    if (error.cause?.code === "ENOENT") console.error("Install Poppler with pdftotext on PATH.");
    else if (error.code === "ENOENT") console.error("PDF file not found.");
    else console.error("Could not check the PDF. Verify the input and Poppler's -tsv support.");
    process.exitCode = 2;
  }
}
