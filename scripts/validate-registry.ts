import fs from "node:fs";
import path from "node:path";
import { loadRegistry } from "./registry-loader.ts";

const rootDir = process.cwd();
const extensions = loadRegistry({ rootDir });

const errors: string[] = [];
const seenNames = new Set<string>();

for (const ext of extensions) {
  const lower = ext.name.toLowerCase();
  if (seenNames.has(lower)) {
    errors.push(`Duplicate extension name: "${ext.name}"`);
  }
  seenNames.add(lower);

  const thumbPath = path.join(rootDir, ext.thumbnail);
  if (!fs.existsSync(thumbPath)) {
    errors.push(`Missing thumbnail for "${ext.name}": ${ext.thumbnail}`);
  }

  try {
    new URL(ext.url);
  } catch {
    errors.push(`Invalid URL for "${ext.name}": ${ext.url}`);
  }
}

if (errors.length > 0) {
  console.error("Registry validation failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

const cranCount = extensions.filter((e) => e.cran).length;
console.log(
  `Registry valid: ${extensions.length} extensions (${cranCount} on CRAN, ${extensions.length - cranCount} GitHub-only).`,
);
