# Will a one-digit change reformat my Markdown table?

Use Node.js 24. From the extracted folder, run each command separately.

```sh
node table-check.mjs fees.md 1 1 2
node table-check.mjs fees.md 2 1 2
```

Both tables have a Visit fee of 240. The test changes the last digit to 9
in memory. GoTipe saves from the original Markdown snapshot, opens the result
and saves it again. The first table changes only on line 7. On the second
test the target is line 14, but the extra spaces and compact separator also
change. The four affected lines are 12, 13, 14 and 15. Exit 1 is expected here.

## Try a local file

Choose a trusted UTF-8 Markdown file up to 64 KiB with LF or CRLF line breaks.
Close the editor or use a saved copy. For the second column of the first data
row in your first top-level table, run this from the extracted folder.

```sh
node table-check.mjs "../my draft.md" 1 1 2
```

The numbers count **table, data row, column** from 1. Skip the header and
separator. Pick an unformatted cell made entirely of digits. The probe substitutes
9 for the final digit, or 8 if it was already 9. It only reads the file. It
prints line numbers without showing the path, cell contents or document. It
runs offline and sends no telemetry.

- **0** means the simulated edit changed exactly one digit.
- **1** means additional bytes changed. Check the original and the proposed
  copy before committing. A single changed line can still include extra changes.
- **2** means the input could not be checked. Try the sample or run
  `node table-check.mjs --help`.

This checks the selected position in one revision. After a sort or an insertion,
pick the coordinates again. It cannot verify that an agent picked the correct
row. Other edits and serializers may produce different results.

[Share one result](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform)
if you tried your own file. Were any other lines affected? Keep your document,
paths and prices private.

## Source and build

GoTipe core 0.1.7 and Markdown 0.1.4, both MIT. The archive includes the
licenses and third-party notices. The GoTipe team prepared this example
with AI assistance.

To build from [the repository](https://github.com/veniameen/gotipe-node-render-example/tree/main/browser),
use Node.js 24, npm and Python 3.9 or later. In the browser folder run
`npm ci --ignore-scripts --no-audit --no-fund`, then `npm run build:table`.
Extract `dist/gotipe-table-check.zip`. Only Node.js is needed to run it.
