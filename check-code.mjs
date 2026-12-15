import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const [, , file, ...extra] = process.argv;
if (!file || extra.length) throw new Error("Usage: node check-code.mjs path/to/document.pdf");

const source = readFileSync(new URL("./long-code.md", import.meta.url), "utf8");
const plain = source.replace(/^# /, "").replace(/^```(?:js)?$/gm, "");
const text = execFileSync("pdftotext", ["-layout", "-enc", "UTF-8", resolve(file), "-"], {
  encoding: "utf8",
});
const pages = text.trimEnd().split("\f");
assert.equal(pages.length, 2, "Expected two pages");

// Poppler inserts spaces and newlines for the printed layout.
const compact = (/** @type {string} */ value) => value.replace(/\s/g, "");
assert.equal(compact(text), compact(plain), "Extracted text differs from long-code.md");
const label = source.match(/const label = "([A-Z0-9]+)";/)?.[1];
assert.equal(label?.length, 203, "Check the marker string in long-code.md");
const wrapped = pages[0].match(/"BEGIN[\d\s]+FINISH"/)?.[0];
assert.ok(wrapped, "Expected the marker string on page 1");
assert.ok(wrapped.includes("\n"), "Expected the long string to wrap on page 1");
assert.equal(compact(wrapped), `"${label}"`);
const last = pages[0].trimEnd().match(/"row-(\d{2})",$/)?.[1];
const first = pages[1].trimStart().match(/^"row-(\d{2})",/)?.[1];
assert.ok(last && first && Number(first) === Number(last) + 1, "Check the page break");
console.log(
  `Matched the text ignoring whitespace. Page break between row-${last} and row-${first}.`,
);
