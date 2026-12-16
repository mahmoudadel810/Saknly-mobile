import { join } from "node:path";
import { readFileSync, readdirSync } from "node:fs";
import process from "node:process";
import assert from "node:assert/strict";

// Plain copyright and trademark text are legal copy. Their emoji variants are not.
const symbol = /[©®™]\uFE0F|(?![©®™])[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u20E3\uFE0F\u2190-\u21FF\u25B2\u25BC\u2605\u2606\u2713-\u2718\u2726-\u2734\u2747\u2794-\u27BE]/u;
const encoded = /\\u\{([\da-f]{1,6})\}|\\u([\da-f]{4})|&#x([\da-f]+);|&#(\d+);/gi;
function hasIcon(line) {
  const decoded = line.replace(encoded, (match, point, unit, hex, decimal) => {
    const code = decimal ? Number(decimal) : parseInt(point || unit || hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
  return symbol.test(decoded) || /&(?:[lrud]arr|harr|rArr|check|checkmark|starf?|cross|heart[s]?);/i.test(line);
}

for (const example of ["\\uD83D\\uDE00", "\\u{1F1EA}", "&#x2197;", "&#10003;", "1\\uFE0F\\u20E3", "&star;"]) {
  assert.ok(hasIcon(example));
}
assert.ok(!hasIcon("سكنلي ٣٦٠° 2026 © **Home**"));

// Deployment archives can omit Git metadata. Walk source directories without following symlinks.
const ignored = new Set(["node_modules", "build", "coverage", "dist", "out", "logs", "android", "ios", "evals"]);
function sources(directory) {
  const paths = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const file = join(directory, entry.name).replaceAll("\\", "/");
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) paths.push(...sources(file));
    } else if (entry.isFile()) {
      paths.push(file);
    }
  }
  return paths;
}

const files = sources(".")
  .filter((file) => /\.(?:[cm]?[jt]sx?|html?|[sc]ss|css|json|svg|vue|svelte|arb|po|properties|ya?ml|xml|ejs|hbs|mdx|txt)$/i.test(file))
  .filter((file) => !/(^|\/)(package-lock\.json|check-ui-emoji\.mjs)$/.test(file));

for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    // Sanitizers must be able to express forbidden code points in their matcher.
    if (/\/uiText\.[jt]s$/.test(file) && /^const \w+ = \/.*\/[gu]+;$/.test(line)) return;
    if (/^\s*(?:\/\/|\/\*\*|\* )/.test(line) && /\.[cm]?[jt]sx?$/.test(file)) return;
    if (!hasIcon(line)) return;
    console.error(file + ":" + (index + 1) + " Use an approved SVG icon or plain text.");
    process.exitCode = 1;
  });
}
console.log("Checked " + files.length + " source and resource files for UI emoji.");
