import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { parse as parseYaml } from "yaml";
import { isValidGithubHandle, normalizeRegistry } from "../src/data/schema.ts";

describe("ggplot2 extensions registry", () => {
  const rootDir = process.cwd();
  const rawConfig = parseYaml(fs.readFileSync(path.join(rootDir, "_config.yml"), "utf8"));
  const rawMeta = JSON.parse(fs.readFileSync(path.join(rootDir, "github_meta.json"), "utf8"));
  const extensions = normalizeRegistry(rawConfig, rawMeta);

  it("loads all registered extensions from _config.yml and github_meta.json", () => {
    expect(extensions.length).toBeGreaterThanOrEqual(170);
    for (const ext of extensions) {
      expect(ext.name.length).toBeGreaterThan(0);
      expect(fs.existsSync(path.join(rootDir, ext.thumbnail))).toBe(true);
      expect(() => new URL(ext.url)).not.toThrow();
      expect(() => new URL(ext.authorUrl)).not.toThrow();
    }
  });

  it("keeps original thumbnail paths including animated GIFs", () => {
    const gganimate = extensions.find((e) => e.name === "gganimate");
    expect(gganimate?.thumbnail).toBe("images/gganimate.gif");

    const ggdist = extensions.find((e) => e.name === "ggdist");
    expect(ggdist?.thumbnail).toBe("images/ggdist.png");
  });

  it("normalizes whitespace and case duplicates across tags", () => {
    const xmrr = extensions.find((e) => e.name === "xmrr");
    expect(xmrr?.tags).toContain("visualization");
    expect(xmrr?.tags).not.toContain("Visualization");
    for (const ext of extensions) {
      for (const tag of ext.tags) {
        expect(tag).toBe(tag.trim());
        expect(tag.length).toBeGreaterThan(0);
      }
    }
  });

  it("falls back to ghuser URL when ghauthor is not a valid GitHub handle", () => {
    expect(isValidGithubHandle("thomasp85")).toBe(true);
    expect(isValidGithubHandle("Claus Wilke")).toBe(false);
    expect(isValidGithubHandle("const-ae and IndrajeetPatil")).toBe(false);

    const ggtext = extensions.find((e) => e.name === "ggtext");
    expect(ggtext?.ghauthor).toBe("Claus Wilke");
    expect(ggtext?.authorUrl).toBe(`https://github.com/${ggtext?.ghuser}`);
  });

  it("prefers live CRAN status from github_meta.json over _config.yml", () => {
    const result = normalizeRegistry(
      {
        widgets: [
          {
            name: "pkgA",
            thumbnail: "images/a.png",
            url: "https://example.com/a",
            ghuser: "alice",
            ghrepo: "pkgA",
            tags: "Stats,  stats , Visualization",
            cran: true,
            ghauthor: "alice",
            short: "Short A",
            description: "Desc A",
          },
        ],
      },
      {
        pkgA_stars: {
          cran: false,
          stargazers_count: 42,
          forks_count: 5,
          open_issues_count: 1,
        },
      },
    );

    expect(result[0]?.cran).toBe(false);
    expect(result[0]?.stars).toBe(42);
    expect(result[0]?.forks).toBe(5);
    expect(result[0]?.openIssues).toBe(1);
    expect(result[0]?.tags).toEqual(["stats", "Visualization"]);
  });
});
