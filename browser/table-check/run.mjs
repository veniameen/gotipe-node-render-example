import { closeSync, constants, fstatSync, openSync, readSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { inspectCell, Unsupported } from "./check.mjs";

const usage = `node table-check.mjs FILE.md TABLE ROW COLUMN
Use 1-based positions. Count top-level tables and data rows, skipping the header.
The cell must contain plain digits. The test changes one digit in memory only.
Exit 0: exact edit. Exit 1: extra changes. Exit 2: unsupported input or error.`;

function readNote(file) {
  if (!/\.md$/i.test(file)) throw new Unsupported("Choose a local .md file.");
  const fd = openSync(file, constants.O_RDONLY | constants.O_NONBLOCK);
  try {
    const info = fstatSync(fd);
    if (!info.isFile() || info.size > 65536) {
      throw new Unsupported("Choose a regular file up to 64 KiB.");
    }
    const bytes = Buffer.alloc(info.size + 1);
    let used = 0;
    while (used < bytes.length) {
      const n = readSync(fd, bytes, used, bytes.length - used, null);
      if (!n) break;
      used += n;
    }
    if (used !== info.size) throw new Unsupported("The file size changed during the read.");
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, used));
    if (/\r(?!\n)|\0/.test(text)) throw new Unsupported("Use UTF-8 Markdown with LF or CRLF.");
    return text;
  } finally {
    closeSync(fd);
  }
}

async function main(args) {
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return 0;
  }
  const [file, ...indexes] = args;
  if (args.length !== 4 || !indexes.every((v) => /^[1-9]\d*$/.test(v))) {
    throw new Unsupported(usage);
  }
  const result = await inspectCell(readNote(file), ...indexes.map(Number));
  console.log("Selected line: " + result.intendedLine);
  console.log(result.changed ? "Changed lines: " + result.changed.join(", ") : "The line count changed.");
  console.log(result.exact ? "Only the test digit changed." : "Review the extra changes before saving.");
  return result.exact ? 0 : 1;
}

const isMain = import.meta.main ?? (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href);
if (isMain) {
  // Let the JS engine's lazy module initialize in the single-file build before main runs.
  Promise.resolve().then(() => main(process.argv.slice(2))).then((code) => {
    process.exitCode = code;
  }).catch((error) => {
    // Unexpected library and OS errors may include document text or paths.
    console.error(error instanceof Unsupported ? error.message : "Could not check this file. Use a readable UTF-8 Markdown file with a supported table.");
    process.exitCode = 2;
  });
}
