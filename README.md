# Render GoTipe JSON in Node

Read a saved GoTipe document and print its HTML and plain text using
`@gotipe/core/server`. GoTipe is an editor library; this example uses its headless
rendering functions without mounting an editor or loading a browser framework.

## Run

Use Node.js 24 and npm. If you already have a clone, open its directory and start
at `npm ci`.

```sh
git clone https://github.com/veniameen/gotipe-node-render-example.git
cd gotipe-node-render-example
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

If a command fails, include the command, the first error and your `node --version`
output when you [ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).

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

Run the CLI command separately to exercise reading an actual file. On December 1,
2026, a clean standalone installation with Node.js 24.12.0 installed the two
pinned dependencies. `npm test` passed, and the file CLI returned the exact output
above without changing its input file. Malformed JSON, a missing file and a
missing argument each exited with code 1 and empty stdout.

This small fixture does not test custom renderers, database integration, a UI,
all document types or a general HTML sanitizer. It renders GoTipe JSON; it does
not import HTML or preserve the original bytes of a Markdown source file.

## Source and license

- [Server conversion guide](https://gotipe.com/docs/conversion/server/)
- [Core package source](https://github.com/veniameen/gotipe/tree/main/packages/core)
- [GoTipe license boundaries](https://gotipe.com/docs/resources/licensing/)

This example, `@gotipe/core` and `@gotipe/markdown` are MIT-licensed. GoTipe's
separate ready-made editor UI and themes use commercial licenses and are not
included here. See [LICENSE](LICENSE).

This is a GoTipe-maintained example, prepared with AI assistance.
