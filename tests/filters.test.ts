import { describe, expect, it } from "vite-plus/test";
import {
  buildAuthorFacets,
  buildTagFacets,
  filterAndSortExtensions,
  parseQueryParams,
  serializeQueryParams,
} from "../src/lib/filters.ts";
import type { Extension } from "../src/data/schema.ts";
import { tokenizeInlineCode } from "../src/lib/utils.ts";

const sample: Extension[] = [
  {
    name: "ggdist",
    thumbnail: "images/ggdist.png",
    thumbnailFile: "ggdist.webp",
    isAnimated: false,
    url: "https://mjskay.github.io/ggdist",
    ghuser: "mjskay",
    ghrepo: "ggdist",
    githubUrl: "https://github.com/mjskay/ggdist",
    ghauthor: "mjskay",
    authorUrl: "https://github.com/mjskay",
    tags: ["visualization", "uncertainty", "probability"],
    cran: true,
    stars: 900,
    forks: 40,
    openIssues: 12,
    short: "Visualizing distributions and uncertainty.",
    description: "Full Bayesian and frequentist uncertainty plots.",
  },
  {
    name: "ggram",
    thumbnail: "images/ggram.png",
    thumbnailFile: "ggram.webp",
    isAnimated: false,
    url: "https://github.com/EvaMaeRey/ggram",
    ghuser: "EvaMaeRey",
    ghrepo: "ggram",
    githubUrl: "https://github.com/EvaMaeRey/ggram",
    ghauthor: "EvaMaeRey",
    authorUrl: "https://github.com/EvaMaeRey",
    tags: ["syntax", "visualization"],
    cran: false,
    stars: 10,
    forks: 2,
    openIssues: 1,
    short: "Execute `ggram()` for code-plot pairs.",
    description: "Side-by-side code and plot display.",
  },
  {
    name: "patchwork",
    thumbnail: "images/patchwork.png",
    thumbnailFile: "patchwork.webp",
    isAnimated: false,
    url: "https://patchwork.data-imaginist.com",
    ghuser: "thomasp85",
    ghrepo: "patchwork",
    githubUrl: "https://github.com/thomasp85/patchwork",
    ghauthor: "thomasp85",
    authorUrl: "https://github.com/thomasp85",
    tags: ["layout", "composition"],
    cran: true,
    stars: 2500,
    forks: 180,
    openIssues: 45,
    short: "The Composer of Plots",
    description: "Combine separate ggplots into the same graphic.",
  },
];

describe("gallery filters and sorting", () => {
  it("composes search, tag, author, and CRAN filters simultaneously", () => {
    const res = filterAndSortExtensions(sample, {
      search: "bayesian",
      tag: "UNCERTAINTY",
      author: "mjskay",
      cranOnly: true,
      sortBy: "stars",
    });
    expect(res.map((e) => e.name)).toEqual(["ggdist"]);
  });

  it("filters CRAN-only extensions cleanly", () => {
    const res = filterAndSortExtensions(sample, {
      search: "",
      tag: "",
      author: "",
      cranOnly: true,
      sortBy: "stars",
    });
    expect(res.map((e) => e.name)).toEqual(["patchwork", "ggdist"]);
  });

  it("sorts by stars, name, author, and forks", () => {
    const base = { search: "", tag: "", author: "", cranOnly: false };

    expect(
      filterAndSortExtensions(sample, { ...base, sortBy: "stars" }).map((e) => e.name),
    ).toEqual(["patchwork", "ggdist", "ggram"]);

    expect(filterAndSortExtensions(sample, { ...base, sortBy: "name" }).map((e) => e.name)).toEqual(
      ["ggdist", "ggram", "patchwork"],
    );

    expect(
      filterAndSortExtensions(sample, { ...base, sortBy: "author" }).map((e) => e.name),
    ).toEqual(["ggram", "ggdist", "patchwork"]);

    expect(
      filterAndSortExtensions(sample, { ...base, sortBy: "forks" }).map((e) => e.name),
    ).toEqual(["patchwork", "ggdist", "ggram"]);
  });

  it("builds tag and author facets sorted by count descending then alphabetically", () => {
    const tags = buildTagFacets(sample);
    expect(tags[0]).toEqual({ value: "visualization", label: "visualization", count: 2 });

    const authors = buildAuthorFacets(sample);
    expect(authors.map((a) => a.label)).toEqual(["EvaMaeRey", "mjskay", "thomasp85"]);
  });

  it("round-trips URL query parameters cleanly", () => {
    const state = {
      search: "uncertainty",
      tag: "visualization",
      author: "mjskay",
      cranOnly: true,
      sortBy: "name" as const,
    };
    const qs = serializeQueryParams(state);
    expect(qs).toBe("?q=uncertainty&tag=visualization&author=mjskay&cran=1&sort=name");
    expect(parseQueryParams(qs)).toEqual(state);

    expect(
      serializeQueryParams({
        search: "",
        tag: "",
        author: "",
        cranOnly: false,
        sortBy: "stars",
      }),
    ).toBe("");
  });

  it("tokenizes backtick inline code safely", () => {
    expect(tokenizeInlineCode("Run `ggram()` now")).toEqual([
      { type: "text", value: "Run " },
      { type: "code", value: "ggram()" },
      { type: "text", value: " now" },
    ]);
  });
});
