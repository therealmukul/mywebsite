import { getCollection, type CollectionEntry } from "astro:content";

export type Blurb = CollectionEntry<"blurbs">;

// Builds run in UTC on CI; always render blurb times in the author's zone.
export const BLURB_TZ = "America/New_York";

export async function getBlurbs(): Promise<Blurb[]> {
  return (await getCollection("blurbs"))
    .filter((b) => !b.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatBlurbDate(date: Date): string {
  const day = date.toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: BLURB_TZ,
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit", timeZone: BLURB_TZ,
  });
  return `${day} · ${time}`;
}

// Plain-text excerpt of a blurb's markdown, for meta descriptions and RSS.
export function blurbExcerpt(body: string, max = 160): string {
  const text = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}
