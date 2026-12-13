# Where did my edit go?

A two-file check for Markdown editors

You change a word in one tab. You open another file, come back and find the old text. Did the editor miss the change, save it to the wrong file or rewrite the source?

## Try two small edits

- In the first file, change **Draft A** to **Draft A1** and save.
- In the second file, change **Draft B** to **Draft B2** and save.
- Close both tabs. Open each file from disk in a plain text editor.

## Read the result

**A digit is missing.** Check which file received the save callback. When a write finishes after a tab switch, the active tab may already refer to a different file.

**Both digits survived.** Compare each file with its original. Look for changes to the YAML title, the markers around bold text and the line endings.

## Check the exported copies

This page started as one Markdown file. The PDF is for reading. The Word copy is for comments. Each should contain both digits and all three steps above.
