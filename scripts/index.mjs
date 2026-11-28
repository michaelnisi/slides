import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const decksDirectory = "decks";
const outputDirectory = "dist";

function readTitle(markdown, fallback) {
  const frontMatter = markdown.match(/^---\n([\s\S]*?)\n---/);
  if (!frontMatter) {
    return fallback;
  }
  const titleLine = frontMatter[1].match(/^title:\s*(.+)$/m);
  if (!titleLine) {
    return fallback;
  }
  return titleLine[1].trim().replace(/^["']|["']$/g, "");
}

function escapeHTML(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const decks = readdirSync(decksDirectory)
  .filter((file) => file.endsWith(".md"))
  .sort()
  .map((file) => {
    const name = basename(file, ".md");
    const markdown = readFileSync(join(decksDirectory, file), "utf8");
    return { href: `${name}.html`, title: readTitle(markdown, name) };
  });

const items = decks
  .map((deck) => `      <li><a href="${escapeHTML(deck.href)}">${escapeHTML(deck.title)}</a></li>`)
  .join("\n");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Slides</title>
    <style>
      :root { color-scheme: light dark; }
      body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; line-height: 1.5; }
      li { margin: 0.5rem 0; }
    </style>
  </head>
  <body>
    <h1>Slides</h1>
    <ul>
${items}
    </ul>
  </body>
</html>
`;

writeFileSync(join(outputDirectory, "index.html"), html);
