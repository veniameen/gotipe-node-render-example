# Render documents with GoTipe in Node.js

[Open a Markdown file in your browser](https://veniameen.github.io/gotipe-node-render-example/)
and download an A4 PDF and an editable Word document. Try **Load example**,
change **EUR 240** to **EUR 250** and compare the two downloads. The browser
processes your draft locally. [See the limits and the source](browser/).

How did the export go? [Choose one answer in Google Forms](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform).
The answer goes to the GoTipe team. No sign-in, email address or file required. For a public reply, [ask on GitHub](https://github.com/veniameen/gotipe/issues/2).
Leave out names, files and private details.

[Watch the 24-second example](https://veniameen.github.io/gotipe-node-render-example/proposal.mp4) · [Captions](https://veniameen.github.io/gotipe-node-render-example/proposal.vtt) · [Open the PDF](https://veniameen.github.io/gotipe-node-render-example/proposal.pdf) · [Download the DOCX](https://veniameen.github.io/gotipe-node-render-example/proposal.docx)

**Why do the two prices differ?** Editing a Word table leaves the earlier PDF
unchanged. In the North Pier sample, update the **Site visit** row in Markdown
and choose **Create both files** again. Open the new pair and look for **EUR 250**
and the logo in each file. The video uses real downloads, a modified DOCX copy
and LibreOffice previews. [How to reproduce the check](browser/#check-the-two-fees).

The example and its GoTipe packages are [free under MIT](LICENSE), including for
commercial use. For Node.js, start with the input you have.

| Input | Output | Start here |
| --- | --- | --- |
| Saved GoTipe JSON | HTML and plain text | [Run the file renderer](#run) |
| A price in your Markdown table | Find out which lines a one-digit change would touch | [Check a saved file offline](#check-table-spacing-before-saving) |
| Two Markdown tables | A one-byte price change and five reopen checks | [Try the table edit](#edit-the-second-markdown-table) or [watch the 12-second replay](media/second-table.mp4) |
| A Markdown handout in GitHub Actions | One PDF and one editable Word file per run | [Try the workflow](#export-markdown-to-pdf-and-docx-with-github-actions) or open the [PDF](media/handout.pdf) and [DOCX](media/handout.docx) |
| Long code in Markdown | A PDF with one code block across two pages | [Open the PDF](media/long-code.pdf) or [check the page break](#long-code-blocks-in-markdown-to-pdf-export) |
| A PDF from your own Markdown | Page numbers to review for clipped text | [Check your PDF locally](#check-your-pdf-for-clipped-text) |
| Your own Markdown file | PDF and editable Word document (DOCX) | [Export a local file](#export-your-own-markdown-file) |
| Your own proposal and a local logo | A4 PDF and editable Word table | [Choose one image](#export-a-proposal-with-your-own-logo) |
| A returned DOCX and the PDF you plan to send | See which file differs from a fresh export | [Check both files locally](#check-a-pdf-and-docx-before-sending) |
| Markdown with a table and a logo | PDF and editable Word document (DOCX) | [Run the export](#convert-markdown-to-pdf-and-docx) or [try it in your browser](https://gotipe.com/docs/conversion/overview/?utm_source=github&utm_medium=referral&utm_campaign=node_markdown_export#try-the-proposal-in-your-browser) |
| HTML tags in the PDF or pipes in Word | Three copies of one timetable, only one native Word table | [Compare the files](markdown-tables.md) or [run the sample](#check-a-timetable-before-export) |

The renderer and table edit share the root lockfile. Only the PDF and DOCX
example installs the WebAssembly exporter.

## Get the project

Use Node.js 24 and npm. [Download the full ZIP](https://github.com/veniameen/gotipe-node-render-example/archive/refs/heads/main.zip)
and open the extracted folder, or choose **Use this template → Create a new repository**
on GitHub and clone your copy. With Git you can also run

```sh
git clone https://github.com/veniameen/gotipe-node-render-example.git
cd gotipe-node-render-example
```

The root folder contains `render-file.mjs`. Start there for JSON and table edits.
For PDF and Word, you can also [download just the exporter](#export-your-own-markdown-file).

## Run

Read a saved GoTipe document and print its HTML and plain text with
`@gotipe/core/server`. The renderer runs without an editor UI or browser framework.

Run these commands in the [project root](#get-the-project).

```sh
npm ci --ignore-scripts --omit=optional --no-audit --no-fund
node render-file.mjs document.json
```

The lockfile pins `@gotipe/core` to **0.1.6** and its Markdown dependency to
**0.1.3**. The optional `@gotipe/wasm` package is absent from this example.
This is runnable source, not a package published to npm; the manifest sets
`private: true`.

The included fixture produces:

```json
{
  "html": "<h2>Status &lt;review&gt; &amp; café</h2>\n<ul>\n<li><strong>Привет 😀 &amp; &lt;done&gt;</strong></li>\n</ul>",
  "text": "Status <review> & café\nПривет 😀 & <done>"
}
```

Pass your own file as the argument:

```sh
node render-file.mjs path/to/document.json
```

The path is relative to the shell's working directory. The script reads UTF-8,
parses JSON, awaits both renderers and prints one JSON object to stdout. It does
not overwrite the input or save the rendered strings. Use the direct `node`
command when piping JSON; `npm run render -- document.json` also works but npm
may print its own command banner.

Missing arguments, unreadable files and malformed JSON exit with an error on
stderr. Parsing JSON does not validate your application's schema or extensions.
The renderers take a document object, not serialized JSON text.

[Report the JSON rendering result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20JSON%20renderer)
or [ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Use the sample file. If a command failed, include the step, the first error and your
`node --version` output. Reports are public. Omit private paths, documents and credentials.

## Check the renderer contract

```sh
npm test
```

This runs [proof.mjs](proof.mjs). It uses the same heading and nested bold list
fixture **in memory**; it does not read `document.json`. The assertions check:

- HTML/text rendering rejects raw JSON strings asynchronously.
- The exact output retains the nested bold text, escapes the fixture's HTML text
  and preserves its Cyrillic, emoji and accented characters.
- The input document remains unchanged, DOM globals are absent, and the optional
  WASM package is unavailable.

The same test command runs [the page checks](check-pages.test.mjs) on synthetic
word boxes. The tests need no Poppler installation.

Run the CLI command separately to exercise reading an actual file. On December 1,
2026, a clean standalone installation with Node.js 24.12.0 installed the two
pinned dependencies. `npm test` passed, and the file CLI returned the exact output
above without changing its input file. Malformed JSON, a missing file and a
missing argument each exited with code 1 and empty stdout.

This small fixture does not test custom renderers, database integration, a UI,
all document types or a general HTML sanitizer. It renders GoTipe JSON; it does
not import HTML or preserve the original bytes of a Markdown source file.

## Check table spacing before saving

Changing one digit in a fee can reformat the whole Markdown table. To check a
saved file locally, [download the table check](https://veniameen.github.io/gotipe-node-render-example/gotipe-table-check.zip)
([SHA-256](https://veniameen.github.io/gotipe-node-render-example/gotipe-table-check.zip.sha256)).
Extract it and open the extracted folder in a terminal. You need Node.js 24.
Run the commands separately.

```sh
node table-check.mjs fees.md 1 1 2
node table-check.mjs fees.md 2 1 2
```

Both tables have a fee of 240. The first command changes only line 7.
The second probes line 14. The extra spaces and the separator change too.

```text
Selected line: 14
Changed lines: 12, 13, 14, 15
Review the extra changes before saving.
```

The second command exits with 1 to flag the extra changes. Try a trusted
local Markdown file up to 64 KiB with a cell containing only digits.

```sh
node table-check.mjs "../my draft.md" 1 1 2
```

The numbers select the first top-level table, first data row and second
column. Pick them again if the rows move. This test changes one digit in
memory, checks the bytes, reopens the copy and saves again. It writes no files
and prints no document text. [How the check works](browser/table-check/)
· [Source](browser/table-check/check.mjs). This command uses GoTipe core
0.1.7 and Markdown 0.1.4 from the browser lockfile. AI assisted with the example.

## Edit the second Markdown table

The day and night plans are in separate tables with a blank line between them.
Change the night price and check whether anything else moves.
[Watch the 12-second replay](media/second-table.mp4) or [get the project](#get-the-project)
and run these commands from its root folder.

```sh
npm ci --ignore-scripts --omit=optional --no-audit --no-fund
npm run table
```

Look for this diff followed by five identical SHA-256 digests.

```diff
- | Night | 53 |
+ | Night | 59 |
```

[The script](second-table.mjs) edits a cell with a headless transaction and
serializes with the original snapshot. It compares every byte, including the
blank line. Each pass parses the previous result, checks for two tables and
serializes again. The entire check runs in memory.

The one-byte result applies to this fixture with spaces around the separator
cells. A compact separator can gain spaces in the edited table.
[See the retry and conflict example](https://gotipe.com/docs/conversion/markdown/?utm_source=github&utm_medium=referral&utm_campaign=node_second_table#edit-a-markdown-table-cell-and-check-the-diff)
for a different input.

[Report your table result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20second%20Markdown%20table).
If a check fails, include the first failing step and Node.js version. Use only
the sample data. Reports are public.

The replay is an AI-assisted visualization of a verified run. Its timing is illustrative.

## Export Markdown to PDF and DOCX with GitHub Actions

A teacher needs a PDF to print and a Word file for a colleague to adapt.
Compare [the Markdown source](handout.md) with the [sample PDF](media/handout.pdf)
and [sample DOCX](media/handout.docx). In both copies, the last column should
show **6 cm** on the map and **1.5 km** on the ground.

1. [Create your own repository from this template](#get-the-project). Use
   `main` as the default branch and make sure GitHub Actions is enabled.
2. Change **Route A** to **Route B** in `handout.md` and push to `main`.
3. In your repository, open **Actions → Markdown to PDF and DOCX**. Choose
   the run for your commit. Under **Artifacts**, download `handout.pdf` and
   `handout.docx`. Check for **Route B** in both.

You can also select **Run workflow** to rebuild without editing.
GitHub requires sign-in and read access for [artifact downloads](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts).
The sample files above stay at **Route A**. The [workflow](.github/workflows/handout.yml)
writes each new pair to a temporary directory on the runner and uploads only
those two files. It never commits them to your repository.

Use UTF-8 Markdown without linked images. Keep private documents out of public
repositories and runs. For a [local export](#export-your-own-markdown-file),
use `../handout.md` as the input from `markdown-to-pdf-docx`.

[Report a workflow result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=GitHub%20Actions%20Markdown%20export).
Mention which file showed your edit or which step failed. Reports are public.
Please use the sample and leave out private text and logs.

## Convert Markdown to PDF and DOCX

A client wants a PDF to circulate and a Word file to revise. The [proposal](markdown-to-pdf-docx/proposal.md)
has three prices. Change one in the source and check both copies.

[Watch the 14-second editor demo](https://gotipe.com/examples/editor-export.mp4).
The React app in the recording adds [PDF and Word buttons](https://gotipe.com/docs/conversion/overview/#export-pdf-and-docx-from-a-react-editor)
above the table. To check the same prices with this Node.js project, edit the
Markdown file and run the command below.

Start in the [project root](#get-the-project). The exporter has its own
dependencies. You can skip the JSON example.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
npm run proposal
```

Open `proposal.pdf` and `proposal.docx` in the new `review-*` directory. In
`proposal.md`, change **EUR 240** to **EUR 250** and run `npm run proposal` again.
The first row should change in both new files. The other fees should still read
EUR 120 and EUR 90. The original pair stays in its own directory.

[render.mjs](markdown-to-pdf-docx/render.mjs) parses the Markdown once. Both
exporters read the same document. The image callback accepts only the bundled
logo path. The Word table has editable cells without visible borders. Its list
numbers are plain text. Keep the Markdown file for text processing.

[Report the proposal result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20proposal%20export).
Did the site visit change in both files? Reports are public. Use the sample amounts
and omit client data, paths and credentials.

### Check a PDF and DOCX before sending

A reviewer changes the site visit from EUR 240 to EUR 255 in the DOCX.
The PDF still says EUR 240. Running the exporter again reads the Markdown,
so the new PDF will also say EUR 240 until you update the source.

Use the [full project](#get-the-project) with Node.js 24. The smaller site ZIP
only exports files. From the project root, make a sample pair.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
npm run proposal
```

Replace `review-ABC123` with the folder printed by that run.

```sh
node check-pair.mjs "review-ABC123/proposal.pdf" "review-ABC123/proposal.docx" proposal
```

Both lines should say `MATCH`. Save a copy of the DOCX as `reviewed.docx`
in that folder. Change the site visit fee in the copy, save and close it.
Check the original PDF against that copy.

```sh
node check-pair.mjs "review-ABC123/proposal.pdf" "review-ABC123/reviewed.docx" proposal
```

Expect `PDF: MATCH` and `DOCX: REVIEW`. Keep the returned file. If you accept
the change, update the fee in `proposal.md` and run `npm run proposal` again.
Open both new files and confirm EUR 255, EUR 120 and EUR 90 in that order.

**For your own files**, give the PDF and DOCX paths first, even if they live
in different folders. Choose the line for the command you used to export.
Keep private inputs and outputs outside Git.

| Original command | What to put after the two paths |
| --- | --- |
| `node export.mjs --input …` | `--input "../../My note.md"` |
| `node with-logo.mjs …` | `--logo "../../My proposal.md" "../../logo.png"` |
| `npm start` with the bundled note | `note` |
| `npm run proposal` | `proposal` |

The check renders the current source in memory and compares each file byte
for byte. It leaves all files untouched. A match means the same exporter
produced identical bytes (exit 0 for two matches). A different version, a
changed logo or simply saving a DOCX again can trigger `REVIEW` (exit 1).
Check the actual edits and layout yourself. Exit 2 means the check could
not run. Keep terminal history private.

[Share one result or ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Checking%20a%20PDF%20and%20DOCX).
Was this your own file or the sample? Which file needed review, and did the
agreed change reach both? Replies are public. Omit documents, paths, logs,
names and prices.

### Check a timetable before export

If you can read `<td>` in your PDF, start with the
[three versions of the same timetable](markdown-tables.md).
From the root of this repository, with Node.js 24 and npm, run

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
node train.mjs
```

[The script](markdown-to-pdf-docx/train.mjs) prints the output directory.
Open `tags.pdf`, `pipes.pdf` and `train.pdf` side by side. All three show
09:14. Of their Word counterparts, only `train.docx` contains a table.
The example uses a new directory each time.

### Export your own Markdown file

Use Node.js 24 and npm. Start with a UTF-8 note without images.

**Exporter only.** [Download the ZIP](https://gotipe.com/examples/gotipe-markdown-export.zip)
([SHA-256](https://gotipe.com/examples/gotipe-markdown-export.zip.sha256)) and extract it.
Put `My note.md` beside the extracted `markdown-to-pdf-docx` folder. Open a
terminal where you can see both the file and that folder.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
npm start -- --input "../My note.md"
```

**Full project.** Put `My note.md` beside the [repository folder](#get-the-project).
Start in the repository root. The note is now two levels above the exporter.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
node export.mjs --input "../../My note.md"
```

If you just ran the proposal, stay in `markdown-to-pdf-docx` and run only
the last line for your layout. You can use an absolute file path in quotes.
npm prints its arguments. For private filenames, use `node export.mjs` in
place of `npm start --` and keep your terminal history private.

Check a line from your note in `document.pdf` and `document.docx` in the new
`review-*` directory. Each run reads the file locally and leaves it untouched.
Keep private files outside your clone.

Did the same line appear in both files? [Share the result of your own export](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20Markdown%20export).
Sign in to GitHub and say which formats you checked and what happened.
The issue is public. Omit the line itself, file names, paths, attachments,
credentials and customer details.

To try the bundled `note.md`, run `npm start` in the same folder.
[Try the Draft B2 edit](markdown-to-pdf-docx/README.md) and
[report the note result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20Markdown%20export).
Use only the sample text.

### Export a proposal with your own logo

If you see “Check the image” after the text-only command, choose the
logo yourself. The [exporter ZIP](https://gotipe.com/examples/gotipe-markdown-export.zip)
([SHA-256](https://gotipe.com/examples/gotipe-markdown-export.zip.sha256)) and
the [full project](#get-the-project) both include `with-logo.mjs`.

From the folder containing `markdown-to-pdf-docx`, try the sample with Node.js 24.
If you already installed the packages in that directory, run just the last line there.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
node with-logo.mjs proposal.md gotipe-logo-64.webp
```

Open `document.pdf` and `document.docx` in the printed `review-*` folder.
Find the logo above the heading and EUR 240 in the first table row. Change
the amount to EUR 250 in a copy of the note and run the command with that
copy. Check the new fee in both files. The first pair stays in its own folder.

For your own proposal, use a UTF-8 Markdown file and a small logo with a
simple file name. For a file called `logo.png`, put this on a line by itself,
with a blank line before and after it.

```md
![Company logo](./logo.png)
```

Stay in `markdown-to-pdf-docx`. Keep both private inputs outside the clone.
Replace both paths with your own.

```sh
node with-logo.mjs "/path/to/offer.md" "/path/to/logo.png"
```

[The script](markdown-to-pdf-docx/with-logo.mjs) reads the two files you name
and writes a new pair locally. Match the filename exactly. In the full project
and the [browser demo](https://veniameen.github.io/gotipe-node-render-example/),
`![Company logo](logo.png)` also works. Keep `./` for older ZIPs.
The script never opens a path from the note. Other image paths
and remote image URLs passed to the resolver stop the export. Embedded data
images are handled separately by the exporters. The PDF uses A4. Word may
reflow the document. The DOCX table has editable cells without visible borders.
Keep private output out of version control. Before sending a revised offer,
[check the PDF and DOCX](#check-a-pdf-and-docx-before-sending) with the same logo.

In the full project, run `node --test *.test.mjs` to check the sample,
error cases and preservation of earlier exports.

[Report what worked or ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20proposal%20export).
Did the logo and the revised fee reach both formats? Say whether you used
the sample or your own file. The report is public. Omit documents, file
names, paths, customer details and actual amounts.

## Check your PDF for clipped text

Before sending a proposal, can you see the total at the bottom of the page?
A text search can still find a price that a PDF viewer hides.

Use the [full project](#get-the-project), Node.js 24 and Poppler with
`pdftotext -cropbox -tsv` support. Start in the repository root. The
[checker](check-pages.mjs) needs no npm install. Try the included export first.

```sh
node check-pages.mjs media/long-code.pdf
```

Expect `OK on 2 pages.` Compare the bottom of page one in the
[original](media/long-code.pdf) and [cropped copy](media/long-code-cropped.pdf).
We raised the bottom edge of the copy by 96 points after export. The last
visible label changes from `row-27` to `row-26`.

```sh
node check-code.mjs media/long-code-cropped.pdf
node check-pages.mjs media/long-code-cropped.pdf
```

The first command still finds `row-27`. The second prints
`REVIEW page 1: Words differ between MediaBox and CropBox.` and exits with 1.
With Poppler 26.02.0 even a cut of 83 points triggers a review. All the words
are still present in both extractions, but one box crosses the bottom edge.

Now [export your note](#export-your-own-markdown-file) or use the PDF you
plan to send. Back in the root, replace the quoted path with the path to
that PDF. The script reads it locally and prints no paths or document text.

```sh
node check-pages.mjs "../My proposal.pdf"
```

- **OK (exit 0)** means each page had the same words, including repeats, in the
  full and cropped extractions. The cropped word boxes fit inside the page.
- **REVIEW (exit 1)** names the page. A changed word list can point to a whole
  missing line. A box can also cross an edge while the word is still present.
  Check the indicated page in your viewer. A font box can extend past the last
  visible pixel.
- **UNKNOWN or a failed check (exit 2)** means at least one page had no measurable
  text in either extraction, or the input or tool failed. Review any other flagged
  pages too. The file and each extraction must fit in 16 MiB.

[The comparison](page-bounds.mjs) checks the MediaBox and CropBox of the same PDF.
It cannot spot a line missing from both, covered text, lost images or a wrong price.
Compare the rendered page with your Markdown before sending it.

[Ask for help or share the result](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=GoTipe%20PDF%20page%20check).
Was this your own GoTipe export or the sample? Did the viewer show the whole
line? The report is public. Omit files, paths, screenshots and customer details.

## Long code blocks in Markdown to PDF export

If your Markdown editor cuts off code blocks in a PDF, try this file in both exporters.
Open the [two-page PDF](media/long-code.pdf) beside the [Markdown source](long-code.md).
Look for two things.

- **Right edge.** One JavaScript string starts with `BEGIN`, contains the numbers
  001 through 064 and ends in `FINISH`. Those 203 characters occupy four printed
  lines. The last one ends with `062063064FINISH";`.
- **Page break.** Page one ends with `row-27`. Page two starts with `row-28`.
  Follow the numbers down to `row-52`, then look for the line below the code block.
  You can also [check the row labels against the CropBox](#check-the-pdf-cropbox).

To generate your own copy, start in the [full project](#get-the-project).
The smaller exporter ZIP doesn't include this test file.

```sh
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
npm start -- --input ../long-code.md
```

Open `document.pdf` in the new `review-*` folder. This example uses Letter paper,
one-inch margins and a 12-point body font. Changing the
[PDF options](https://gotipe.com/docs/conversion/pdf/) can move the page break.

### Check the extracted text

If you have Poppler's `pdftotext`, stay in `markdown-to-pdf-docx` and run

```sh
node ../check-code.mjs ../media/long-code.pdf
```

To check your export, replace `../media/long-code.pdf` with the path printed
by the exporter followed by `document.pdf`, for example `review-Ab1234/document.pdf`.
The [check](check-code.mjs) compares the text in order, ignoring whitespace that
may change with wrapping. It verifies that the string wraps and reports which rows meet.
Also look at the right edge in a PDF viewer. A viewer can extract text that it
doesn't draw.

One reader difference matters if you index PDFs. On this file, Poppler and macOS
PDFKit returned the expected characters after ignoring whitespace. Python's
`pypdf` 6.16.2 inserted NUL characters with `extract_text()`. For a code search
index, keep the Markdown source.

### Check the PDF CropBox

For a document without the 52 numbered rows, use [the general page check](#check-your-pdf-for-clipped-text).

The CropBox sets the part of a PDF page a viewer normally shows. If someone
crops the bottom of page one after export, the text check above can still
find `row-27` even when you can't see it.

From `markdown-to-pdf-docx`, use a version of Poppler that supports
`pdftotext -cropbox -tsv`. Run the check on the sample, then try your copy.

```sh
node ../check-crop.mjs ../media/long-code.pdf
```

[The script](check-crop.mjs) expects the layout of this two-page example.
It checks the order and all four edges of the 52 numbered word boxes.
With Poppler 26.02.0, cropping 96 points off the bottom of page one produced
`Page 1: missing row-27 in CropBox text.` A smaller cut can leave the label
in the text while its box crosses the edge. Look at both pages in a viewer
to check what you can see.

[Report a missing character or row](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20PDF%20code%20block).
Include the PDF viewer, the last characters you see and the two row numbers.
Please use the sample file and keep private code out of the report.

## Source and license

- [Server conversion guide](https://gotipe.com/docs/conversion/server/)
- [Core package source](https://github.com/veniameen/gotipe/tree/main/packages/core)
- [GoTipe licensing](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md)

The example code, `@gotipe/core`, `@gotipe/markdown`, `@gotipe/export` and
`@gotipe/export-wasm` are MIT-licensed. The logo identifies GoTipe.
See [LICENSE](LICENSE).

This is a GoTipe-maintained example, prepared with AI assistance.
