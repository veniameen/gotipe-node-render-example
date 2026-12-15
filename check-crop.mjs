import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

function fail(/** @type {string} */ message) {
  console.error(message);
  process.exit(1);
}

const [, , file, ...extra] = process.argv;
if (!file || extra.length) fail("Usage: node check-crop.mjs path/to/document.pdf");

const result = spawnSync("pdftotext", ["-cropbox", "-tsv", "-enc", "UTF-8", resolve(file), "-"], {
  encoding: "utf8",
});
if (result.error) fail(result.error.message);
if (result.status !== 0 || result.stderr.trim()) fail(result.stderr.trim() || "pdftotext failed.");

// Poppler reports the page dimensions and word boxes relative to the CropBox.
const [header, ...lines] = result.stdout.trimEnd().split(/\r?\n/);
if (header !== "level\tpage_num\tpar_num\tblock_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext") {
  fail("Expected Poppler's pdftotext -tsv columns.");
}

const pages = [];
for (const line of lines) {
  const fields = line.split("\t");
  const [level, number] = fields;
  const text = fields[11];
  if (fields.length !== 12 || !/^[1-5]$/.test(level)) fail("Malformed pdftotext record.");
  if (level !== "1" && (!pages.length || number !== String(pages.length))) fail("Unexpected page number.");
  if (level !== "1" && !(level === "5" && text.includes("row-"))) continue;

  const coords = fields.slice(6, 10);
  const [left, top, width, height] = coords.map(Number);
  if (coords.some((v) => !/^-?\d+(?:\.\d+)?$/.test(v) || !Number.isFinite(Number(v))) || width <= 0 || height <= 0) {
    fail(`Page ${number}: invalid box for ${text}.`);
  }
  if (level === "1") {
    if (number !== String(pages.length + 1) || text !== "###PAGE###" || left !== 0 || top !== 0) {
      fail("Unexpected page record.");
    }
    pages.push({ width, height, rows: [] });
  } else {
    pages[pages.length - 1].rows.push({ text, left, top, width, height });
  }
}

// The supplied long-code.pdf breaks between rows 27 and 28.
if (pages.length !== 2) fail("Expected two pages.");
for (const [number, first, last] of [[1, 1, 27], [2, 28, 52]]) {
  const page = pages[number - 1];
  let previousTop = -1;
  for (let n = first; n <= last; n++) {
    const label = `row-${String(n).padStart(2, "0")}`;
    const row = page.rows[n - first];
    if (!row || row.text !== `"${label}",`) {
      if (page.rows.some((word) => word.text === `"${label}",`)) fail(`Page ${number}: expected ${label} next.`);
      fail(`Page ${number}: missing ${label} in CropBox text.`);
    }
    if (row.left < 0 || row.top < 0 || row.left + row.width > page.width || row.top + row.height > page.height) {
      fail(`Page ${number}: ${label} extends outside the CropBox.`);
    }
    if (row.top <= previousTop) fail(`Page ${number}: ${label} is out of vertical order.`);
    previousTop = row.top;
  }
  if (page.rows.length !== last - first + 1) fail(`Page ${number}: extra row label.`);
}

console.log("All 52 row labels fit inside the CropBox, in order on pages 1 and 2.");
