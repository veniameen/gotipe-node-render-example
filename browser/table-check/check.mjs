import { isDeepStrictEqual } from "node:util";
import { createHeadlessEditor } from "@gotipe/core/server";
import { parseMarkdown, serializeMarkdown, textRangeToMd } from "@gotipe/markdown";

export class Unsupported extends Error {}

// IDs belong to one parse. Keep every other field, including attributes and marks.
function shape(block) {
  const { id, children, ...fields } = block;
  return { ...fields, children: children.map(shape) };
}

function target(blocks, table, row, column) {
  const block = blocks.filter((item) => item.type === "table")[table - 1];
  const cell = block?.children[row]?.children[column - 1];
  if (cell?.type !== "tableCell") {
    throw new Unsupported("Check the table, data row and column. The header does not count as a data row.");
  }
  return cell;
}

export async function inspectCell(source, table, row, column) {
  if (![table, row, column].every((n) => Number.isSafeInteger(n) && n > 0)) {
    throw new Unsupported("Indexes start at 1.");
  }
  const { doc, snapshot } = parseMarkdown(source);
  const original = serializeMarkdown(doc, snapshot);
  if (original.text !== source) throw new Unsupported("Opening and saving already changes this file.");

  const cell = target(doc.blocks, table, row, column);
  const [span] = cell.content ?? [];
  if (cell.content?.length !== 1 || span.marks.length || !/^[0-9]+$/.test(span.text)) {
    throw new Unsupported("Choose an unformatted cell containing only digits.");
  }

  // Map this cell in this revision. A global text replacement could hit another table.
  const point = (offset) => ({ blockId: cell.id, offset });
  const range = textRangeToMd(original.map, point(0), point(span.text.length));
  if (!range || source.slice(range.start, range.end) !== span.text) {
    throw new Unsupported("Could not locate the literal digits in the source.");
  }
  const digit = span.text.endsWith("9") ? "8" : "9";
  const expected = source.slice(0, range.end - 1) + digit + source.slice(range.end);
  const editor = await createHeadlessEditor({ extensions: [], content: doc });
  let saved;
  try {
    const end = span.text.length;
    const applied = editor.dispatch({ steps: [
      { type: "deleteText", blockId: cell.id, from: end - 1, to: end },
      { type: "insertText", blockId: cell.id, offset: end - 1, text: digit, marks: [] },
    ] });
    if (!applied) throw new Unsupported("The editor rejected the test change.");
    saved = serializeMarkdown(editor.getJSON(), snapshot).text;
  } finally {
    editor.destroy();
  }

  const reopened = parseMarkdown(saved);
  const intended = parseMarkdown(expected);
  const updated = target(reopened.doc.blocks, table, row, column);
  if (updated.content?.[0]?.text !== span.text.slice(0, -1) + digit ||
      !isDeepStrictEqual(reopened.doc.blocks.map(shape), intended.doc.blocks.map(shape))) {
    throw new Unsupported("The reopened document differs from the intended edit.");
  }
  if (serializeMarkdown(reopened.doc, reopened.snapshot).text !== saved) {
    throw new Unsupported("Another save changed the copy again.");
  }

  const lines = (text) => text.split(/(?<=\n)/);
  const before = lines(source);
  const after = lines(saved);
  const intendedLine = lines(source.slice(0, range.end)).length;
  if (before.length !== after.length) {
    return { intendedLine, changed: null, exact: false };
  }
  const changed = [];
  for (let i = 0; i < before.length; i++) {
    if (before[i] !== after[i]) changed.push(i + 1);
  }
  return { intendedLine, changed, exact: saved === expected };
}
