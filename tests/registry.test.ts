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
    for (const widget of rawConfig.widgets) {
      expect(widget).not.toHaveProperty("cran");
      expect(Array.isArray(widget.tags)).toBe(true);
    }
    for (const ext of extensions) {
      expect(ext.name.length).toBeGreaterThan(0);
      expect(typeof rawMeta[`${ext.name}_stars`]?.cran).toBe("boolean");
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
    expect(xmrr?.tags).toContain("control charts");
    expect(xmrr?.tags).not.toContain("Control Charts");
    for (const ext of extensions) {
      for (const tag of ext.tags) {
        expect(tag).toBe(tag.trim());
        expect(tag.length).toBeGreaterThan(0);
        expect(tag.toLowerCase()).not.toBe("visualization");
      }
    }
  });

  it("falls back to ghuser URL when ghauthor is not a valid GitHub handle", () => {
    expect(isValidGithubHandle("thomasp85")).toBe(true);
    expect(isValidGithubHandle("Claus Wilke")).toBe(false);
    expect(isValidGithubHandle("const-ae and IndrajeetPatil")).toBe(false);

    const ggsignif = extensions.find((e) => e.name === "ggsignif");
    expect(ggsignif?.ghauthor).toBe("const-ae and IndrajeetPatil");
    expect(ggsignif?.authorUrl).toBe(`https://github.com/${ggsignif?.ghuser}`);
  });

  it("derives CRAN status from github_meta.json and defaults to false when absent", () => {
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
            ghauthor: "alice",
            short: "Short A",
            description: "Desc A",
          },
          {
            name: "pkgB",
            thumbnail: "images/b.png",
            url: "https://example.com/b",
            ghuser: "bob",
            ghrepo: "pkgB",
            tags: "themes",
            ghauthor: "bob",
            short: "Short B",
            description: "Desc B",
          },
          {
            name: "pkgC",
            thumbnail: "images/c.png",
            url: "https://example.com/c",
            ghuser: "carol",
            ghrepo: "pkgC",
            tags: "geoms",
            ghauthor: "carol",
            short: "Short C",
            description: "Desc C",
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
        pkgB_stars: {
          cran: true,
          stargazers_count: 10,
          forks_count: 1,
          open_issues_count: 0,
        },
      },
    );

    expect(result[0]?.cran).toBe(false);
    expect(result[0]?.stars).toBe(42);
    expect(result[0]?.forks).toBe(5);
    expect(result[0]?.openIssues).toBe(1);
    expect(result[0]?.tags).toEqual(["stats", "Visualization"]);

    expect(result[1]?.cran).toBe(true);
    expect(result[2]?.cran).toBe(false);
  });
});
