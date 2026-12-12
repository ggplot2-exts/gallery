import fs from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig, lazyPlugins, type Plugin } from "vite-plus";
import { parse as parseYaml } from "yaml";
import { normalizeRegistry, type Extension } from "./src/data/schema.ts";

const VIRTUAL_ID = "virtual:extensions";
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;

const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function readExtensions(rootDir: string): Extension[] {
  const configPath = path.join(rootDir, "_config.yml");
  const metaPath = path.join(rootDir, "github_meta.json");
  const rawConfig = parseYaml(fs.readFileSync(configPath, "utf8"));
  const rawMeta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};
  return normalizeRegistry(rawConfig, rawMeta);
}

function ggplot2RegistryPlugin(): Plugin {
  const rootDir = process.cwd();
  const imagesRoot = path.resolve(rootDir, "images");
  const watchedFiles = new Set([
    path.resolve(rootDir, "_config.yml"),
    path.resolve(rootDir, "github_meta.json"),
  ]);

  return {
    name: "ggplot2-extensions-registry",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return;
      const extensions = readExtensions(rootDir);
      return `export const extensions = ${JSON.stringify(extensions)};`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url ?? "").split("?")[0] ?? "";
        const match = reqPath.match(/^\/(?:gallery\/)?images\/([^/]+)$/);
        if (!match) return next();

        const fileName = decodeURIComponent(match[1] ?? "");
        const filePath = path.resolve(imagesRoot, fileName);
        if (!filePath.startsWith(imagesRoot + path.sep) || !fs.existsSync(filePath)) {
          return next();
        }

        const ext = path.extname(filePath).toLowerCase();
        res.setHeader("Content-Type", MIME_TYPES[ext] ?? "application/octet-stream");
        fs.createReadStream(filePath).pipe(res);
      });
    },
    generateBundle() {
      const extensions = readExtensions(rootDir);
      const emitted = new Set<string>();
      for (const ext of extensions) {
        if (emitted.has(ext.thumbnail)) continue;
        emitted.add(ext.thumbnail);
        const srcPath = path.resolve(rootDir, ext.thumbnail);
        if (!fs.existsSync(srcPath)) {
          this.error(`Missing thumbnail for "${ext.name}": ${ext.thumbnail}`);
        }
        this.emitFile({
          type: "asset",
          fileName: ext.thumbnail,
          source: fs.readFileSync(srcPath),
        });
      }
    },
    handleHotUpdate({ file, server }) {
      if (watchedFiles.has(path.resolve(file))) {
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}

export default defineConfig({
  base: "/gallery/",
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  fmt: {
    ignorePatterns: [
      "_config.yml",
      "github_meta.json",
      ".github/workflows/update_github_meta.yaml",
      "dist",
    ],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    include: ["tests/**/*.test.ts"],
  },
  plugins: lazyPlugins(() => [tailwindcss(), vue(), ggplot2RegistryPlugin()]),
});
