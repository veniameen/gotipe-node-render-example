const header = "level\tpage_num\tpar_num\tblock_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext";

function pages(tsv) {
  const [columns, ...lines] = tsv.replace(/\r?\n$/, "").split(/\r?\n/);
  if (columns !== header) throw new Error("Expected pdftotext -tsv columns.");
  const result = [];
  for (const line of lines) {
    const fields = line.split("\t");
    const [level, number] = fields;
    const word = fields[11];
    if (fields.length !== 12 || !/^[1-5]$/.test(level)) throw new Error("Invalid TSV record.");
    if (level !== "1" && (!result.length || number !== String(result.length))) {
      throw new Error("Missing page record.");
    }
    // Flows, blocks and lines can include whitespace. Measure the words themselves.
    if (level !== "1" && level !== "5") continue;
    const coords = fields.slice(6, 10);
    const [x, y, width, height] = coords.map(Number);
    if (coords.some((v) => !/^-?\d+(?:\.\d+)?$/.test(v) || !Number.isFinite(Number(v))) ||
        width <= 0 || height <= 0) {
      throw new Error("Invalid box.");
    }
    if (level === "1") {
      if (number !== String(result.length + 1) || word !== "###PAGE###" || x !== 0 || y !== 0) {
        throw new Error("Invalid page record.");
      }
      result.push({ width, height, counts: new Map(), edges: new Set() });
      continue;
    }
    if (!word) throw new Error("Missing word.");
    const page = result.at(-1);
    page.counts.set(word, (page.counts.get(word) ?? 0) + 1);
    if (x < 0) page.edges.add("left");
    if (y < 0) page.edges.add("top");
    if (x + width > page.width) page.edges.add("right");
    if (y + height > page.height) page.edges.add("bottom");
  }
  if (!result.length) throw new Error("No page records.");
  return result;
}

// A fully hidden word can disappear from the second extraction. Checking only
// the surviving boxes would miss that case. Count repeated words on each page.
export function comparePages(mediaText, cropText) {
  const media = pages(mediaText);
  const crop = pages(cropText);
  if (media.length !== crop.length) throw new Error("Mismatched page counts.");
  return crop.map(({ counts, edges }, index) => {
    const original = media[index].counts;
    const changed = original.size !== counts.size ||
      Array.from(original).some(([word, count]) => counts.get(word) !== count);
    const status = changed || edges.size ? "REVIEW" : counts.size ? "OK" : "UNKNOWN";
    return { status, edges: [...edges], changed };
  });
}
