import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface InlineToken {
  type: "text" | "code";
  value: string;
}

/**
 * Safely splits backtick-wrapped inline code (e.g. `ggram()`) into typed tokens
 * so templates can render <code> without v-html or XSS risk.
 */
export function tokenizeInlineCode(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const regex = /`([^`]+)`/g;
  let lastIndex = 0;

  for (const match of input.matchAll(regex)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ type: "text", value: input.slice(lastIndex, start) });
    }
    tokens.push({ type: "code", value: match[1] ?? "" });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: "text", value: input.slice(lastIndex) });
  }

  return tokens;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  }
  return value.toLocaleString();
}
