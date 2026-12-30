import { readFileSync } from "node:fs";

const url = "https://veniameen.github.io/gotipe-node-render-example/";
const image = url + "preview.png";
const alt = "GoTipe shows the North Pier Markdown proposal beside the Download PDF and Download DOCX buttons.";

export function pagesMetadata(env) {
  // Match the Pages deployment in .github/workflows/browser.yml. Keep other builds portable.
  if (env.GITHUB_ACTIONS !== "true" || env.GITHUB_REPOSITORY !== "veniameen/gotipe-node-render-example"
    || env.GITHUB_REF !== "refs/heads/main" || !["push", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME)) {
    return false;
  }

  return {
    name: "export-pages-metadata",
    transformIndexHtml(html) {
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
      const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      if (!title || !description) throw new Error("Missing exporter title or description");
      const social = { title, description, image, "image:alt": alt };
      const og = {
        type: "website", site_name: "GoTipe", url, ...social,
        "image:type": "image/png", "image:width": "1200", "image:height": "630",
      };
      const twitter = { card: "summary_large_image", ...social };
      return [
        { tag: "link", attrs: { rel: "canonical", href: url } },
        { tag: "link", attrs: { rel: "help", href: "./llms.txt", type: "text/plain" } },
        ...Object.entries(og).map(([key, content]) => ({ tag: "meta", attrs: { property: "og:" + key, content } })),
        ...Object.entries(twitter).map(([key, content]) => ({ tag: "meta", attrs: { name: "twitter:" + key, content } })),
      ].map((tag) => ({ ...tag, injectTo: "head" }));
    },
    generateBundle() {
      const assets = ["llms.txt", "preview.png", "proposal.mp4", "proposal.vtt", "proposal.pdf", "proposal.docx"];
      for (const fileName of assets) {
        this.emitFile({ type: "asset", fileName, source: readFileSync(fileName) });
      }
    },
  };
}
