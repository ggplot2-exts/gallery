import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { normalizeRegistry, type Extension } from "../src/data/schema.ts";

export interface LoadRegistryOptions {
  rootDir?: string;
}

export function loadRegistry(options: LoadRegistryOptions = {}): Extension[] {
  const rootDir = options.rootDir ?? process.cwd();
  const configPath = path.join(rootDir, "_config.yml");
  const metaPath = path.join(rootDir, "github_meta.json");

  const rawConfig = parseYaml(fs.readFileSync(configPath, "utf8"));
  const rawMeta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};

  return normalizeRegistry(rawConfig, rawMeta);
}
