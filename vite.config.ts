import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig, lazyPlugins, type Plugin } from "vite-plus";
import { loadRegistry } from "./scripts/registry-loader.ts";

const VIRTUAL_ID = "virtual:extensions";
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;

function ggplot2RegistryPlugin(): Plugin {
  const rootDir = process.cwd();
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
      const extensions = loadRegistry({ rootDir });
      return `export const extensions = ${JSON.stringify(extensions)};`;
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
    ignorePatterns: ["_config.yml", "github_meta.json", "dist", "public/thumbnails"],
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
