/**
 * Badges shown on the back of a member's cards. They're decoration and recognition only:
 * they never change trust pills or what anyone is allowed to do (that's shared/trust.ts).
 */
import { BADGE_ROLE_IDS } from "./discord-config";
import type { NewQuestInput } from "./types";

export type BadgeKey =
  | "bug-bounty"
  | "first-post"
  | "meter-down"
  | "shutter-up"
  | "both-sides"
  | "cutting-chai"
  | "regular-customer"
  | "price-tag"
  | "front-page"
  | "local-express"
  | "pyjama-shift"
  | "l-plate"
  | "half-century"
  | "bright-idea"
  | "double-take"
  | "nice-to-meet-you"
  | "show-dont-tell"
  | "early-bird";

export interface BadgeInfo {
  name: string;
  /** The line under the name. */
  subtitle: string;
  /** Shown while it isn't earned yet. */
  howTo: string;
  /** Finishes "You earned the … badge ___." */
  earnedFor: string;
  /** Given by this Discord role. Without one, the site awards the badge itself. */
  roleId?: string;
  /** Very rare: its name and drawing stay secret until it's earned. */
  hidden?: boolean;
  /** A special moving surface on the drawing. */
  finish?: "foil";
}

export const BADGES: Record<BadgeKey, BadgeInfo> = {
  "bug-bounty": {
    name: "Bug Bounty Hunter",
    subtitle: "Nothing crawls past you.",
    howTo: "Report a real bug.",
    earnedFor: "for finding a real bug",
    roleId: BADGE_ROLE_IDS.bugBounty,
  },
  // The key stays "first-post" in the database, so the name can change without a migration.
  "first-post": {
    name: "Ice Breaker",
    subtitle: "First to break the silence.",
    howTo: "Post your first quest.",
    earnedFor: "for posting your first quest",
  },
  "meter-down": {
    name: "Meter Down",
    subtitle: "Your ride has started.",
    howTo: "Post a “Looking for work” quest.",
    earnedFor: "for your first “Looking for work” quest",
  },
  "shutter-up": {
    name: "Shutter Up",
    subtitle: "Open for business.",
    howTo: "Post a “Hiring / needs help” quest.",
    earnedFor: "for your first “Hiring” quest",
  },
  "both-sides": {
    name: "Both Sides of the Counter",
    subtitle: "Gives work, takes work.",
    howTo: "Post both a “Looking for work” and a “Hiring” quest.",
    earnedFor: "for posting both kinds of quest",
  },
  "cutting-chai": {
    name: "Cutting Chai",
    subtitle: "Ek aur cutting, last wali. Pakka.",
    howTo: "Post quests on 5 different days.",
    earnedFor: "for posting quests on 5 different days",
  },
  "regular-customer": {
    name: "Regular Customer",
    subtitle: "Naam likhne ki zaroorat nahi.",
    howTo: "Post quests on 10 different days.",
    earnedFor: "for posting quests on 10 different days",
  },
  "price-tag": {
    name: "Price Tag",
    subtitle: "Dedh sau rupiya dega",
    howTo: "Post a quest with a price.",
    earnedFor: "for putting a price on a quest",
  },
  "front-page": {
    name: "Front Page",
    subtitle: "Pinned for all to see.",
    howTo: "Get one of your quests pinned by Crew.",
    earnedFor: "for having a quest pinned",
  },
  // The key is older than the name; it stays so stored badges keep working.
  "local-express": {
    name: "Local Train",
    subtitle: "Agla station: Aapka Sheher.",
    howTo: "Post a quest with a city.",
    earnedFor: "for posting a quest with a city",
  },
  "pyjama-shift": {
    name: "Pyjama Shift",
    subtitle: "Dress code: comfortable.",
    howTo: "Post a remote quest.",
    earnedFor: "for posting a remote quest",
  },
  "l-plate": {
    name: "Learner's Licence",
    subtitle: "Har legend kabhi intern tha.",
    howTo: "Post a “Looking for work” quest for an internship.",
    earnedFor: "for looking for an internship",
  },
  "half-century": {
    name: "Half Century",
    subtitle: "Raise the bat.",
    howTo: "Reach Arcane level 50.",
    earnedFor: "for reaching level 50",
  },
  // To be given by a Discord role: add its roleId once the role exists.
  "bright-idea": {
    name: "Bright Idea",
    subtitle: "You said it, we built it.",
    howTo: "Have one of your suggestions built.",
    earnedFor: "for an idea that got built",
  },
  "double-take": {
    name: "Double Take",
    subtitle: "You had to check again.",
    howTo: "Turn cards over 50 times.",
    earnedFor: "for turning cards over 50 times",
    hidden: true,
  },
  "nice-to-meet-you": {
    name: "Nice to Meet You",
    subtitle: "Now they know you.",
    howTo: "Add a bio on My card.",
    earnedFor: "for adding a bio",
  },
  "show-dont-tell": {
    name: "Show, Don't Tell",
    subtitle: "Your work speaks.",
    howTo: "Add a portfolio link on My card.",
    earnedFor: "for adding a portfolio link",
  },
  "early-bird": {
    name: "Early Bird (Foil)",
    subtitle: "Here before the crowd.",
    howTo: "Post a quest during early access.",
    earnedFor: "for posting a quest during early access",
    finish: "foil",
  },
};

export const BADGE_KEYS = Object.keys(BADGES) as BadgeKey[];

export function isBadgeKey(value: unknown): value is BadgeKey {
  return typeof value === "string" && Object.hasOwn(BADGES, value);
}

/** Posting badges count days, not quests, so deleting and reposting can't rack them up. */
export const CHAI_DAYS = 5;
export const REGULAR_DAYS = 10;

export const HALF_CENTURY_LEVEL = 50;
/** How many times cards have to be turned over for the secret Double Take badge. */
export const DOUBLE_TAKE_FLIPS = 50;

/** The calendar day in India (UTC+5:30), as YYYY-MM-DD. */
export function countingDay(now: Date): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}

/** The badges one new quest earns, given what its author already holds. */
export function badgesForPost(
  quest: Pick<NewQuestInput, "kind" | "workMode" | "engagement" | "location" | "price">,
  held: BadgeKey[],
  earlyAccess: boolean,
  /** Different days this author has posted on, today included. */
  daysPosted: number,
): BadgeKey[] {
  const keys: BadgeKey[] = ["first-post", quest.kind === "looking" ? "meter-down" : "shutter-up"];
  // Old quests are deleted, so the two badges above are the proof someone has posted both kinds.
  const have = new Set([...held, ...keys]);
  if (have.has("meter-down") && have.has("shutter-up")) keys.push("both-sides");
  if (daysPosted >= CHAI_DAYS) keys.push("cutting-chai");
  if (daysPosted >= REGULAR_DAYS) keys.push("regular-customer");
  if (quest.price) keys.push("price-tag");
  if (quest.location) keys.push("local-express");
  if (quest.workMode === "Remote") keys.push("pyjama-shift");
  // Only for the person looking: offering an internship doesn't count.
  if (quest.kind === "looking" && quest.engagement === "Internship") keys.push("l-plate");
  if (earlyAccess) keys.push("early-bird");
  return keys;
}

/** How many places the shelf on My card has. Places without a badge yet show as locked. */
export const BADGE_SLOTS = 50;
/** How many of those unfilled places are shown as hidden (very rare) badges. */
export const HIDDEN_SLOTS = 5;

export type ShelfSlot =
  | { kind: "earned" | "locked"; key: BadgeKey }
  /** "hidden" = very rare and secret. "soon" = not revealed yet. */
  | { kind: "hidden" | "soon" };

/** Everything on the shelf in order: earned first, then locked, not revealed, and hidden last. */
export function badgeShelf(earned: BadgeKey[]): ShelfSlot[] {
  const mine = [...new Set(earned)];
  const rest = BADGE_KEYS.filter((k) => !mine.includes(k));
  const locked = rest.filter((k) => !BADGES[k].hidden);
  const secret = rest.length - locked.length;
  const empty = Math.max(0, BADGE_SLOTS - mine.length - locked.length - secret);
  // A hidden badge already earned uses up one of the hidden places, so the total doesn't grow.
  const found = mine.filter((k) => BADGES[k].hidden).length;
  const hidden = Math.min(secret + empty, Math.max(secret, HIDDEN_SLOTS - found));
  return [
    ...mine.map((key): ShelfSlot => ({ kind: "earned", key })),
    ...locked.map((key): ShelfSlot => ({ kind: "locked", key })),
    ...Array.from({ length: empty - (hidden - secret) }, (): ShelfSlot => ({ kind: "soon" })),
    ...Array.from({ length: hidden }, (): ShelfSlot => ({ kind: "hidden" })),
  ];
}
