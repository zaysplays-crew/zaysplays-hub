/** Searching and filtering the board. Plain functions so they can be tested. */
import type { Member, Quest } from "./types";

const normalise = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Does this quest match what the visitor typed? Every word they typed must appear somewhere:
 * title, details, tags, job type, remote/on-site, city, or who posted it.
 */
export function matchesSearch(quest: Quest, author: Member, query: string): boolean {
  const terms = normalise(query).split(" ").filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalise(
    [
      quest.title,
      quest.details,
      ...quest.tags,
      quest.engagement,
      quest.workMode,
      quest.location ?? "",
      author.displayName,
      author.handle,
    ].join(" "),
  );
  return terms.every((t) => haystack.includes(t));
}

/** Value of the "Where" dropdown: "any", "mode:Remote" or "city:mumbai". */
export type LocationFilter = string;

export function matchesLocation(quest: Quest, filter: LocationFilter): boolean {
  if (filter === "any") return true;
  if (filter.startsWith("mode:")) return quest.workMode === filter.slice(5);
  if (filter.startsWith("city:")) return normalise(quest.location ?? "") === filter.slice(5);
  return true;
}

/** Cities people have typed, de-duplicated ("mumbai" and "Mumbai" count once), A to Z. */
export function cityOptions(quests: Quest[]): { value: string; label: string }[] {
  const seen = new Map<string, string>();
  for (const q of quests) {
    const label = (q.location ?? "").trim().replace(/\s+/g, " ");
    if (label && !seen.has(normalise(label))) seen.set(normalise(label), label);
  }
  return [...seen.entries()]
    .map(([key, label]) => ({ value: `city:${key}`, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Newest first. On "All quests", pinned cards lead (the most recently pinned on top). */
export function boardOrder(pinsFirst: boolean): (a: Quest, b: Quest) => number {
  return (a, b) =>
    (pinsFirst ? (b.pinnedAt ?? "").localeCompare(a.pinnedAt ?? "") : 0) ||
    b.createdAt.localeCompare(a.createdAt);
}
