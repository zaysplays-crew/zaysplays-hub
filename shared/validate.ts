/**
 * Input rules for quests and profiles. Used by the form (to guide people) and by the
 * server (to enforce them). Never trust the browser: the server always re-checks.
 */
import { scanFields } from "./moderation";
import { formatRupees, isPrice } from "./price";
import {
  ENGAGEMENTS,
  LIMITS,
  QUEST_KINDS,
  WORK_MODES,
  type NewQuestInput,
  type ProfileInput,
} from "./types";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

// Also hidden characters (zero-width, soft hyphen, right-to-left overrides) used to sneak things past filters.
const CONTROL_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g;

/** Trim, normalise line endings and drop invisible control characters. */
function clean(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/\r\n?/g, "\n").replace(CONTROL_CHARS, "").trim()
    : "";
}

/** Line breaks are kept, but a run of empty lines shrinks to one, so no card gets stretched. */
const paragraphs = (text: string): string => text.replace(/\n(?:[^\S\n]*\n){2,}/g, "\n\n");

const tidyTag = (t: string): string =>
  clean(t).toLowerCase().replace(/^#+/, "").replace(/\s+/g, " ").trim();

/**
 * Commas separate tags, but people also type "#one #two" or just spaces. A "#" only splits
 * after a space, so "c#" survives. A piece too long to be one tag is split into its words
 * rather than thrown away.
 */
function splitTags(raw: string): string[] {
  return raw.split(/[,;\n]|\s+(?=#)/).flatMap((part) => {
    const tag = tidyTag(part);
    return tag.length > LIMITS.tagLength ? tag.split(" ") : [tag];
  });
}

/** What becomes of the tags someone typed: the ones we keep, and the ones we can't. */
export function readTags(raw: string | string[]): {
  tags: string[];
  overLimit: string[];
  tooLong: string[];
} {
  const all = [...new Set((Array.isArray(raw) ? raw.map(tidyTag) : splitTags(raw)).filter(Boolean))];
  const fits = all.filter((t) => t.length <= LIMITS.tagLength);
  return {
    tags: fits.slice(0, LIMITS.tags),
    overLimit: fits.slice(LIMITS.tags),
    tooLong: all.filter((t) => t.length > LIMITS.tagLength),
  };
}

/** "#React, react ,Design" → ["react", "design"] (lowercase, no #, unique, max 5). */
export function parseTags(raw: string | string[]): string[] {
  return readTags(raw).tags;
}

/** A short heads-up for the form, so no tag ever goes missing without a word. */
export function tagNote(raw: string): string | null {
  const { tags, overLimit, tooLong } = readTags(raw);
  const short = (t: string): string => (t.length > 30 ? `${t.slice(0, 29)}…` : t);
  const notes: string[] = [];
  if (overLimit.length)
    notes.push(`Only the first ${LIMITS.tags} tags are kept. Left out: ${overLimit.map(short).join(", ")}.`);
  if (tooLong.length)
    notes.push(`Too long for a tag (${LIMITS.tagLength} characters max): ${tooLong.map(short).join(", ")}.`);
  if (tags.some((t) => t.split(" ").length > 2))
    notes.push("Use commas to separate tags, or several words become one tag.");
  return notes.length ? notes.join(" ") : null;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validateNewQuest(input: unknown): Result<NewQuestInput> {
  if (!isRecord(input)) return { ok: false, error: "Send the quest as JSON." };

  const kind = input["kind"];
  if (typeof kind !== "string" || !(kind in QUEST_KINDS))
    return { ok: false, error: "Pick a kind of quest." };

  const title = clean(input["title"]).replace(/\s*\n\s*/g, " ");
  if (!title) return { ok: false, error: "Add a title." };
  if (title.length > LIMITS.title)
    return { ok: false, error: `Title can be at most ${LIMITS.title} characters.` };

  const details = paragraphs(clean(input["details"]));
  if (!details) return { ok: false, error: "Add some details." };
  if (details.length > LIMITS.details)
    return { ok: false, error: `Details can be at most ${LIMITS.details} characters.` };

  const engagement = input["engagement"];
  if (typeof engagement !== "string" || !(ENGAGEMENTS as string[]).includes(engagement))
    return { ok: false, error: "Pick a type of work." };
  const workMode = input["workMode"];
  if (typeof workMode !== "string" || !(WORK_MODES as string[]).includes(workMode))
    return { ok: false, error: "Pick where the work happens." };

  const rawTags = input["tags"];
  if (rawTags !== undefined && !(Array.isArray(rawTags) && rawTags.every((t) => typeof t === "string")))
    return { ok: false, error: "Tags must be a list of words." };
  const tags = parseTags((rawTags as string[] | undefined) ?? []);

  const price = input["price"];
  if (price !== undefined && !isPrice(price))
    return { ok: false, error: `Enter the amount in whole rupees, up to ${formatRupees(LIMITS.priceMax)}.` };

  const location = clean(input["location"]).replace(/\s+/g, " ");
  if (location.length > LIMITS.location)
    return { ok: false, error: `City can be at most ${LIMITS.location} characters.` };

  const problem = scanFields([
    { label: "title", text: title },
    { label: "details", text: details },
    { label: "tags", text: tags.join(" ") },
    { label: "city", text: location },
  ]);
  if (problem) return { ok: false, error: problem };

  return {
    ok: true,
    value: {
      kind: kind as NewQuestInput["kind"],
      title,
      details,
      tags,
      engagement: engagement as NewQuestInput["engagement"],
      workMode: workMode as NewQuestInput["workMode"],
      ...(location ? { location } : {}),
      ...(price ? { price: { amount: price.amount, unit: price.unit } } : {}),
    },
  };
}

const BLOCKED_HOSTS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rebrand.ly", "shorturl.at",
  "discord.gg", "discord.com", "discordapp.com", "t.me", "wa.me", "linktr.ee",
];

/** Only plain http(s) links, no logins in the URL. Returns the cleaned URL or null. */
export function cleanPortfolioUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text) return "";
  if (text.length > LIMITS.portfolioUrl) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    if (!host.includes(".")) return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":")) return null; // raw IP addresses
    if (host.split(".").some((part) => part.startsWith("xn--"))) return null; // look-alike domains
    // Link shorteners and invite links hide where they lead.
    if (BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function validateProfile(input: unknown): Result<ProfileInput> {
  if (!isRecord(input)) return { ok: false, error: "Send the profile as JSON." };
  const bio = paragraphs(clean(input["bio"]));
  if (bio.length > LIMITS.bio)
    return { ok: false, error: `Bio can be at most ${LIMITS.bio} characters.` };
  const problem = scanFields([{ label: "bio", text: bio }]);
  if (problem) return { ok: false, error: problem };
  const portfolioRaw = typeof input["portfolioUrl"] === "string" ? input["portfolioUrl"] : "";
  const portfolioUrl = cleanPortfolioUrl(portfolioRaw);
  if (portfolioUrl === null)
    return { ok: false, error: "That portfolio link doesn't look right. Use a normal web address." };
  return { ok: true, value: { bio, portfolioUrl } };
}

/** Which notifications to mark as read. */
export function validateReadIds(input: unknown): Result<string[]> {
  const ids: unknown = typeof input === "object" && input !== null ? (input as { ids?: unknown }).ids : null;
  const fine =
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= 50 &&
    ids.every((id): id is string => typeof id === "string" && /^[\w-]{1,64}$/.test(id));
  return fine ? { ok: true, value: ids as string[] } : { ok: false, error: "That doesn't look right." };
}
