// Builds lib/media-manifest.json — a list of the static images committed under
// public/gallery and public/media. The admin "Choose Existing" image picker
// reads this instead of scanning the filesystem at runtime, which is not
// reliable on serverless hosts (public/ files are not in the function bundle).
//
// Runs automatically before every build (see the "prebuild" npm script).

import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const DIRS = ["gallery", "media"];

const manifest = {};
for (const dir of DIRS) {
  let entries = [];
  try {
    entries = readdirSync(join(root, "public", dir));
  } catch {
    entries = [];
  }
  manifest[dir] = entries
    .filter((name) => IMAGE_EXT.has(extname(name).toLowerCase()))
    .sort();
}

const outDir = join(root, "lib");
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "media-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);

const total = Object.values(manifest).reduce((n, a) => n + a.length, 0);
console.log(`media-manifest.json: ${total} static images`);
