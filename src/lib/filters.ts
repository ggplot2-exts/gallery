import type { Extension } from "../data/schema.ts";

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export type SortOption = "stars" | "name" | "author" | "forks";

export interface FilterState {
  search: string;
  tag: string;
  author: string;
  cranOnly: boolean;
  sortBy: SortOption;
}

const VALID_SORTS = new Set<SortOption>(["stars", "name", "author", "forks"]);

export function parseQueryParams(searchString: string): FilterState {
  const params = new URLSearchParams(searchString);
  const sortParam = params.get("sort") as SortOption | null;

  return {
    search: params.get("q") ?? "",
    tag: params.get("tag") ?? "",
    author: params.get("author") ?? "",
    cranOnly: params.get("cran") === "1" || params.get("cran") === "true",
    sortBy: sortParam && VALID_SORTS.has(sortParam) ? sortParam : "stars",
  };
}

export function serializeQueryParams(state: FilterState): string {
  const params = new URLSearchParams();
  const q = state.search.trim();
  if (q) params.set("q", q);
  if (state.tag) params.set("tag", state.tag);
  if (state.author) params.set("author", state.author);
  if (state.cranOnly) params.set("cran", "1");
  if (state.sortBy !== "stars") params.set("sort", state.sortBy);
  const str = params.toString();
  return str ? `?${str}` : "";
}

export function filterAndSortExtensions(
  items: readonly Extension[],
  state: FilterState,
): Extension[] {
  const q = state.search.trim().toLowerCase();
  const tagLower = state.tag.trim().toLowerCase();
  const authorLower = state.author.trim().toLowerCase();

  const filtered = items.filter((ext) => {
    if (state.cranOnly && !ext.cran) {
      return false;
    }

    if (tagLower && !ext.tags.some((t) => t.toLowerCase() === tagLower)) {
      return false;
    }

    if (authorLower && ext.ghauthor.toLowerCase() !== authorLower) {
      return false;
    }

    if (q) {
      const haystack =
        `${ext.name} ${ext.ghauthor} ${ext.ghuser} ${ext.short} ${ext.description} ${ext.tags.join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (state.sortBy) {
      case "name":
        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      case "author":
        return (
          a.ghauthor.localeCompare(b.ghauthor, undefined, { sensitivity: "base" }) ||
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );
      case "forks":
        return b.forks - a.forks || b.stars - a.stars || a.name.localeCompare(b.name);
      case "stars":
      default:
        return (
          b.stars - a.stars || a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );
    }
  });

  return sorted;
}

export function buildTagFacets(items: readonly Extension[]): FacetOption[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const ext of items) {
    for (const tag of ext.tags) {
      const key = tag.toLowerCase();
      const current = counts.get(key);
      if (current) {
        current.count++;
      } else {
        counts.set(key, { label: tag, count: 1 });
      }
    }
  }

  return [...counts.values()]
    .sort(
      (a, b) =>
        b.count - a.count || a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
    )
    .map((entry) => ({ value: entry.label, label: entry.label, count: entry.count }));
}

export function buildAuthorFacets(items: readonly Extension[]): FacetOption[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const ext of items) {
    const key = ext.ghauthor.toLowerCase();
    const current = counts.get(key);
    if (current) {
      current.count++;
    } else {
      counts.set(key, { label: ext.ghauthor, count: 1 });
    }
  }

  return [...counts.values()]
    .sort(
      (a, b) =>
        b.count - a.count || a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
    )
    .map((entry) => ({ value: entry.label, label: entry.label, count: entry.count }));
}
