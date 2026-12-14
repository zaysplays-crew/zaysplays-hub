/**
 * Trust pills + access gate.
 *
 * Pure functions with no network calls, so they're easy to test and they run
 * the same in the browser (demo) and in the Worker (real Discord login).
 * Change the rules here and the FAQ page explains the new rules automatically.
 */
import { LEVEL_ROLES, TRUST_ROLES, type TrustRoleKey } from "./discord-config";

// ── Rules (tweak these) ─────────────────────────────────────────────
export const RULES = {
  /** Discord accounts younger than this can't see the board (keeps bots/alts out). */
  minAccountAgeDays: 30,
  /** Arcane level needed to post. */
  minLevelToPost: 5,
  /** "Regular" tier: level AND time in the server. */
  regularMinLevel: 10,
  regularMinDaysInServer: 90,
} as const;

export type TierKey = "crew" | "trusted" | "og" | "regular" | "new";

export interface TierInfo {
  key: TierKey;
  label: string;
  emoji: string;
  /** Lower = more trusted. */
  rank: number;
  /** Who gets it, in plain words (shown in the FAQ). */
  rule: string;
}

/** Rename tiers here; nothing else needs to change. */
export const TIERS: Record<TierKey, TierInfo> = {
  crew: {
    key: "crew",
    label: "Crew",
    emoji: "🛡️",
    rank: 0,
    rule: "Server staff: Admin, Shivsainik or Youtube Mod.",
  },
  trusted: {
    key: "trusted",
    label: "Trusted",
    emoji: "🤝",
    rank: 1,
    rule: "Karyakarta, ZP Founding Crew or Official.",
  },
  og: {
    key: "og",
    label: "OG",
    emoji: "🏺",
    rank: 2,
    rule: "Early member: 2K Crew, Year One Fam, 5K Crew or 10K Crew.",
  },
  regular: {
    key: "regular",
    label: "Regular",
    emoji: "🎟️",
    rank: 3,
    rule: `Level ${RULES.regularMinLevel}+ and in the server for ${RULES.regularMinDaysInServer}+ days.`,
  },
  new: {
    key: "new",
    label: "New",
    emoji: "🌱",
    rank: 4,
    rule: "Everyone else who passes the gate. Everyone starts here!",
  },
};

export const TIER_ORDER: TierKey[] = ["crew", "trusted", "og", "regular", "new"];

const STAFF: TrustRoleKey[] = ["admin", "shivsainik", "youtubeMod"];
const TRUSTED: TrustRoleKey[] = ["karyakarta", "zpFoundingCrew", "official"];
/** Ordered rarest first. */
const OG: TrustRoleKey[] = ["crew2k", "yearOneFam", "crew5k", "crew10k"];

export interface MemberSignals {
  accountCreatedAt: Date;
  joinedServerAt: Date;
  roleKeys: TrustRoleKey[];
  level: number;
}

export interface TrustReason {
  text: string;
  /** True if this signal is what earned the tier. */
  decisive: boolean;
}

export interface TrustResult {
  tier: TierInfo;
  reasons: TrustReason[];
  /** Trust-relevant roles the member holds, most important first. */
  notableRoles: TrustRoleKey[];
  level: number;
  daysInServer: number;
  accountAgeDays: number;
  gate: GateResult;
}

export interface GateResult {
  canView: boolean;
  canPost: boolean;
  /** Human-readable reasons when blocked. */
  blockers: string[];
}

const DAY_MS = 86_400_000;

export function daysBetween(from: Date, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / DAY_MS));
}

/** "2 yrs 3 mos", "5 mos", "12 days". */
export function formatDuration(days: number): string {
  if (days < 31) return `${days} day${days === 1 ? "" : "s"}`;
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30.44);
  const parts: string[] = [];
  if (years) parts.push(`${years} yr${years === 1 ? "" : "s"}`);
  if (months) parts.push(`${months} mo${months === 1 ? "" : "s"}`);
  return parts.join(" ") || "1 yr";
}

export function checkGate(signals: MemberSignals, now: Date = new Date()): GateResult {
  const accountAgeDays = daysBetween(signals.accountCreatedAt, now);
  const blockers: string[] = [];
  const canView = accountAgeDays >= RULES.minAccountAgeDays;
  if (!canView) {
    const wait = RULES.minAccountAgeDays - accountAgeDays;
    blockers.push(
      `Your Discord account is ${formatDuration(accountAgeDays)} old. Accounts need to be ${RULES.minAccountAgeDays}+ days old to keep bots out. Come back in ${formatDuration(wait)}!`,
    );
  }
  const levelOk = signals.level >= RULES.minLevelToPost;
  if (canView && !levelOk) {
    blockers.push(
      `Posting unlocks at Arcane Level ${RULES.minLevelToPost} (you're Level ${signals.level}). Chat in the server and you'll get there.`,
    );
  }
  return { canView, canPost: canView && levelOk, blockers };
}

export function computeTrust(signals: MemberSignals, now: Date = new Date()): TrustResult {
  const has = (k: TrustRoleKey): boolean => signals.roleKeys.includes(k);
  const staff = STAFF.filter(has);
  const trusted = TRUSTED.filter(has);
  const og = OG.filter(has);
  const daysInServer = daysBetween(signals.joinedServerAt, now);
  const accountAgeDays = daysBetween(signals.accountCreatedAt, now);

  let tierKey: TierKey = "new";
  if (staff.length) tierKey = "crew";
  else if (trusted.length) tierKey = "trusted";
  else if (og.length) tierKey = "og";
  else if (signals.level >= RULES.regularMinLevel && daysInServer >= RULES.regularMinDaysInServer)
    tierKey = "regular";

  const reasons: TrustReason[] = [];
  const roleReason = (k: TrustRoleKey, decisive: boolean): void => {
    reasons.push({ text: `${TRUST_ROLES[k].name}: ${TRUST_ROLES[k].meaning}`, decisive });
  };
  staff.forEach((k) => roleReason(k, tierKey === "crew"));
  trusted.forEach((k) => roleReason(k, tierKey === "trusted"));
  og.forEach((k) => roleReason(k, tierKey === "og"));
  reasons.push({
    text: `Arcane Level ${signals.level}`,
    decisive: tierKey === "regular",
  });
  reasons.push({
    text: `In the server for ${formatDuration(daysInServer)}`,
    decisive: tierKey === "regular",
  });
  reasons.push({ text: `Discord account is ${formatDuration(accountAgeDays)} old`, decisive: false });

  return {
    tier: TIERS[tierKey],
    reasons,
    notableRoles: [...staff, ...trusted, ...og],
    level: signals.level,
    daysInServer,
    accountAgeDays,
    gate: checkGate(signals, now),
  };
}

/** Server staff: may take down or pin any quest. */
export function isStaff(trust: Pick<TrustResult, "tier">): boolean {
  return trust.tier.key === "crew";
}

// ── Discord helpers (used by the real login) ────────────────────────

const DISCORD_EPOCH = 1420070400000n;

/** Every Discord ID encodes when it was created. */
export function snowflakeToDate(id: string): Date {
  return new Date(Number((BigInt(id) >> 22n) + DISCORD_EPOCH));
}

/** Turn the raw role IDs Discord gives us into trust role keys + a level. */
export function resolveRoles(roleIds: string[]): { roleKeys: TrustRoleKey[]; level: number } {
  const ids = new Set(roleIds);
  const roleKeys = (Object.keys(TRUST_ROLES) as TrustRoleKey[]).filter((k) => {
    const id = TRUST_ROLES[k].id;
    return id !== "TODO" && ids.has(id);
  });
  const level = LEVEL_ROLES.filter((r) => r.id !== "TODO" && ids.has(r.id)).reduce(
    (max, r) => Math.max(max, r.level),
    0,
  );
  return { roleKeys, level };
}
