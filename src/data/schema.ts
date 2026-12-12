import { z } from "zod";

export const rawWidgetSchema = z.object({
  name: z.string().trim().min(1),
  thumbnail: z.string().trim().min(1),
  url: z.string().trim().optional().default(""),
  ghuser: z.string().trim().min(1),
  ghrepo: z.string().trim().min(1),
  tags: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .default(""),
  cran: z.boolean().optional().default(false),
  ghauthor: z.string().trim().optional().default(""),
  short: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

export const rawConfigSchema = z.object({
  widgets: z.array(rawWidgetSchema).min(1),
});

export const githubMetaEntrySchema = z.object({
  cran: z.boolean().optional(),
  stargazers_count: z.number().int().nonnegative().optional().default(0),
  open_issues_count: z.number().int().nonnegative().optional().default(0),
  forks_count: z.number().int().nonnegative().optional().default(0),
  watchers_count: z.number().int().nonnegative().optional().default(0),
});

export const githubMetaSchema = z.record(z.string(), githubMetaEntrySchema);

export type RawWidget = z.infer<typeof rawWidgetSchema>;
export type GithubMetaMap = z.infer<typeof githubMetaSchema>;

export interface Extension {
  name: string;
  thumbnail: string;
  thumbnailFile: string;
  isAnimated: boolean;
  url: string;
  ghuser: string;
  ghrepo: string;
  githubUrl: string;
  ghauthor: string;
  authorUrl: string;
  tags: string[];
  cran: boolean;
  stars: number;
  forks: number;
  openIssues: number;
  short: string;
  description: string;
}

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export function isValidGithubHandle(value: string): boolean {
  return GITHUB_USERNAME_RE.test(value.trim());
}

export function getOptimizedThumbnailName(thumbnailPath: string): {
  fileName: string;
  isAnimated: boolean;
} {
  const base = thumbnailPath.replace(/^images\//, "");
  const isAnimated = base.toLowerCase().endsWith(".gif");
  if (isAnimated) {
    return { fileName: base, isAnimated: true };
  }
  const stem = base.replace(/\.[^.]+$/, "");
  return { fileName: `${stem}.webp`, isAnimated: false };
}

function parseRawTags(raw: string | string[]): string[] {
  const list = Array.isArray(raw) ? raw : raw.split(",");
  return list.map((t) => t.trim()).filter((t) => t.length > 0);
}

function cleanText(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

export function normalizeRegistry(rawConfigInput: unknown, rawMetaInput: unknown): Extension[] {
  const config = rawConfigSchema.parse(rawConfigInput);
  const meta = githubMetaSchema.parse(rawMetaInput);

  // Build canonical casing map for tags by picking the most frequent casing
  // (preferring lowercase on ties, matching the majority convention in _config.yml).
  const tagCasingCounts = new Map<string, Map<string, number>>();
  for (const w of config.widgets) {
    for (const tag of parseRawTags(w.tags)) {
      const lower = tag.toLowerCase();
      let counts = tagCasingCounts.get(lower);
      if (!counts) {
        counts = new Map<string, number>();
        tagCasingCounts.set(lower, counts);
      }
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  const canonicalTag = new Map<string, string>();
  for (const [lower, counts] of tagCasingCounts.entries()) {
    let bestTag = lower;
    let bestCount = -1;
    for (const [variant, count] of counts.entries()) {
      const isBetter = count > bestCount || (count === bestCount && variant === lower);
      if (isBetter) {
        bestTag = variant;
        bestCount = count;
      }
    }
    canonicalTag.set(lower, bestTag);
  }

  return config.widgets.map((w) => {
    const metaEntry = meta[`${w.name}_stars`];
    const githubUrl = `https://github.com/${w.ghuser}/${w.ghrepo}`;
    const url = w.url || githubUrl;
    const ghauthor = w.ghauthor || w.ghuser;
    const authorUrl = isValidGithubHandle(ghauthor)
      ? `https://github.com/${ghauthor}`
      : `https://github.com/${w.ghuser}`;

    const seenTags = new Set<string>();
    const tags: string[] = [];
    for (const rawTag of parseRawTags(w.tags)) {
      const lower = rawTag.toLowerCase();
      if (!seenTags.has(lower)) {
        seenTags.add(lower);
        tags.push(canonicalTag.get(lower) ?? rawTag);
      }
    }

    const { fileName, isAnimated } = getOptimizedThumbnailName(w.thumbnail);

    return {
      name: w.name,
      thumbnail: w.thumbnail,
      thumbnailFile: fileName,
      isAnimated,
      url,
      ghuser: w.ghuser,
      ghrepo: w.ghrepo,
      githubUrl,
      ghauthor,
      authorUrl,
      tags,
      cran: typeof metaEntry?.cran === "boolean" ? metaEntry.cran : w.cran,
      stars: metaEntry?.stargazers_count ?? 0,
      forks: metaEntry?.forks_count ?? 0,
      openIssues: metaEntry?.open_issues_count ?? 0,
      short: cleanText(w.short),
      description: cleanText(w.description),
    };
  });
}
