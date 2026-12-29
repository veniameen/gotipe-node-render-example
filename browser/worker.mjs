import init from "@gotipe/export-wasm";
import { makePair } from "./export.mjs";
import { InputError } from "./inputs.mjs";

self.onmessage = async ({ data }) => {
  try {
    const { pdf, docx } = await makePair(data.source, data.logo);
    self.postMessage({ pdf, docx });
  } catch (error) {
    // Never forward the original exception, paths or document contents to the page.
    const message = error instanceof InputError
      ? error.message
      : "Could not make both documents. Check the image and try a shorter Markdown file.";
    self.postMessage({ message });
  }
};

init().then(
  () => self.postMessage({ ready: true }),
  () => self.postMessage({ failed: true }),
);
