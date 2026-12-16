import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { comparePages } from "./page-bounds.mjs";

const header = "level\tpage_num\tpar_num\tblock_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext";
function page(words, number = 1, height = 100) {
  const rows = [`1\t${number}\t0\t0\t0\t0\t0\t0\t100\t${height}\t-1\t###PAGE###`];
  for (const [index, [text, x = 20, y = 20, width = 17, h = 8]] of words.entries()) {
    rows.push(`5\t${number}\t0\t0\t0\t${index}\t${x}\t${y}\t${width}\t${h}\t100\t${text}`);
  }
  return rows.join("\n") + "\n";
}
const tsv = (...pages) => header + "\n" + pages.join("");
const quote = tsv(page([["North"], ["EUR"], ["240"]]));

test("a margin trim may move the origin or change reading order", () => {
  const crop = tsv(page([["240", 0, 0], ["EUR", 83, 82], ["North"]], 1, 90));
  assert.deepEqual(comparePages(quote, crop), [{ status: "OK", edges: [], changed: false }]);
});

test("one clipped word is enough, even when the text still matches", () => {
  for (const [x, y, edge] of [[-1, 0, "left"], [84, 0, "right"], [0, -1, "top"], [0, 93, "bottom"]]) {
    const [result] = comparePages(quote, tsv(page([["North"], ["EUR"], ["240", x, y]])));
    assert.deepEqual(result, { status: "REVIEW", edges: [edge], changed: false });
  }
});

test("losing a copy or splitting a word is visible even with no overhanging boxes", () => {
  const original = tsv(page([["North"], ["EUR"], ["EUR"]]));
  for (const words of [[["North"], ["EUR"]], [["North"], ["EUR"], ["UR"]], [["North"], ["North"], ["EUR"]]]) {
    assert.deepEqual(comparePages(original, tsv(page(words)))[0],
      { status: "REVIEW", edges: [], changed: true });
  }
});

test("moving an identical word between pages cannot hide the loss", () => {
  const original = tsv(page([["EUR"]]), page([["240"]], 2));
  const crop = tsv(page([["240"]]), page([["EUR"]], 2));
  assert.deepEqual(comparePages(original, crop).map((p) => p.status), ["REVIEW", "REVIEW"]);
});

test("a blank page has no evidence, but an entirely cropped page has a mismatch", () => {
  const blank = tsv(page([]));
  assert.equal(comparePages(blank, blank)[0].status, "UNKNOWN");
  assert.equal(comparePages(quote, blank)[0].status, "REVIEW");
});

test("malformed or incomplete page data never passes", () => {
  for (const value of [
    "", header, quote.replace("level", "page"), quote.replace("###PAGE###", ""),
    quote.replace("5\t1", "5\t2"), quote.replace("North", ""), quote.replace("North", "bad\tword"),
    quote.replace("20\t20", "20\tNaN"), quote.replace("20\t20", "20\t"),
    quote.replace("17\t8", "17\t0"), tsv(page([], 2)), quote + page([], 2),
  ]) {
    assert.throws(() => comparePages(quote, value));
    assert.throws(() => comparePages(value, quote));
  }
});

test("usage and missing-file errors omit input paths", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "check-pages-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("./check-pages.mjs", import.meta.url));
  for (const args of [[], ["private.pdf"], ["private.pdf", "secret.pdf"]]) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
    assert.equal(result.status, 2);
    assert.doesNotMatch(result.stdout + result.stderr, /private|secret|file:\/\//);
  }
});
