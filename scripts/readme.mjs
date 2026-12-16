import { readFileSync, writeFileSync } from "node:fs";
import { listRecentDecks } from "./decks.mjs";

const readmePath = "README.md";
const siteURL = "https://michaelnisi.github.io/slides/";
const count = 5;
const start = "<!-- recent-decks:start -->";
const end = "<!-- recent-decks:end -->";

const items = listRecentDecks()
  .slice(0, count)
  .map((deck) => `- [${deck.title}](${siteURL}${deck.href})`)
  .join("\n");

const readme = readFileSync(readmePath, "utf8");
const pattern = new RegExp(`${start}[\\s\\S]*?${end}`);
if (!pattern.test(readme)) {
  throw new Error(`${readmePath} is missing the ${start} … ${end} markers`);
}

const updated = readme.replace(pattern, `${start}\n${items}\n${end}`);
if (process.argv.includes("--check")) {
  if (updated !== readme) {
    console.error(`${readmePath} is out of date. Run npm run readme.`);
    process.exit(1);
  }
} else {
  writeFileSync(readmePath, updated);
}
