import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

export const decksDirectory = "decks";

export function readTitle(markdown, fallback) {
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

// When the deck file was first committed, as an ISO 8601 date, or null if untracked.
function addedAt(path) {
  const output = execFileSync(
    "git",
    ["log", "--follow", "--diff-filter=A", "--format=%aI", "--", path],
    { encoding: "utf8" },
  ).trim();
  const dates = output.split("\n").filter(Boolean);
  return dates.at(-1) ?? null;
}

export function listDecks() {
  return readdirSync(decksDirectory)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const name = basename(file, ".md");
      const path = join(decksDirectory, file);
      const markdown = readFileSync(path, "utf8");
      return { name, path, href: `${name}.html`, title: readTitle(markdown, name) };
    });
}

// Decks newest first, by the date each was first committed. Uncommitted decks come first.
export function listRecentDecks() {
  return listDecks()
    .map((deck) => ({ ...deck, added: addedAt(deck.path) }))
    .sort((a, b) => {
      const aTime = a.added ? Date.parse(a.added) : Infinity;
      const bTime = b.added ? Date.parse(b.added) : Infinity;
      return bTime - aTime;
    });
}
