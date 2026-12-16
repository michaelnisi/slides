import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { listDecks } from "./decks.mjs";

const outputDirectory = "dist";

function escapeHTML(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const decks = listDecks();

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
