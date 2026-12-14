/**
 * Badges shown on the back of a member's cards. They're decoration and recognition only:
 * they never change trust pills or what anyone is allowed to do (that's shared/trust.ts).
 */
import { BADGE_ROLE_IDS } from "./discord-config";

export type BadgeKey = "bug-bounty" | "first-post";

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
};

export const BADGE_KEYS = Object.keys(BADGES) as BadgeKey[];

export function isBadgeKey(value: unknown): value is BadgeKey {
  return typeof value === "string" && Object.hasOwn(BADGES, value);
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
  const hidden = secret + Math.min(HIDDEN_SLOTS, empty);
  return [
    ...mine.map((key): ShelfSlot => ({ kind: "earned", key })),
    ...locked.map((key): ShelfSlot => ({ kind: "locked", key })),
    ...Array.from({ length: empty - (hidden - secret) }, (): ShelfSlot => ({ kind: "soon" })),
    ...Array.from({ length: hidden }, (): ShelfSlot => ({ kind: "hidden" })),
  ];
}
