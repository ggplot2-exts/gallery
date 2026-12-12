import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { loadRegistry } from "./registry-loader.ts";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "public", "thumbnails");
fs.mkdirSync(outDir, { recursive: true });

const extensions = loadRegistry({ rootDir });

let converted = 0;
let copied = 0;
let skipped = 0;
let totalSrcBytes = 0;
let totalOutBytes = 0;

await Promise.all(
  extensions.map(async (ext) => {
    const srcPath = path.join(rootDir, ext.thumbnail);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing thumbnail for "${ext.name}": ${ext.thumbnail}`);
    }

    const outPath = path.join(outDir, ext.thumbnailFile);
    const srcStat = fs.statSync(srcPath);
    totalSrcBytes += srcStat.size;

    if (fs.existsSync(outPath)) {
      const outStat = fs.statSync(outPath);
      if (outStat.mtimeMs >= srcStat.mtimeMs) {
        totalOutBytes += outStat.size;
        skipped++;
        return;
      }
    }

    if (ext.isAnimated) {
      fs.copyFileSync(srcPath, outPath);
      totalOutBytes += fs.statSync(outPath).size;
      copied++;
      return;
    }

    await sharp(srcPath)
      .resize({
        width: 700,
        height: 600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toFile(outPath);

    totalOutBytes += fs.statSync(outPath).size;
    converted++;
  }),
);

const mb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
console.log(
  `Thumbnails ready (${extensions.length} total: ${converted} converted, ${copied} copied, ${skipped} cached) — ${mb(totalSrcBytes)} -> ${mb(totalOutBytes)}.`,
);
