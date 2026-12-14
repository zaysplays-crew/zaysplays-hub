/**
 * Discord server + role configuration.
 *
 * Role and server IDs are NOT secrets: anyone in the server can copy them.
 * That's why they live in the repo (secrets go in .dev.vars instead).
 *
 * How to get an ID:
 *   Discord → User Settings → Advanced → turn on Developer Mode.
 *   Server ID: right-click the server icon → Copy Server ID.
 *   Role ID:   Server Settings → Roles → right-click a role → Copy Role ID.
 *
 * Any entry still set to "TODO" is ignored until it's filled in.
 */

/** Permanent invite (never expires, unlimited uses) for people who aren't in the server yet. */
export const DISCORD_INVITE_URL = "https://discord.gg/BbP7BZbQdt";

export const GUILD_ID: string = "758426853798051850";

export type TrustRoleKey =
  | "admin"
  | "shivsainik"
  | "youtubeMod"
  | "karyakarta"
  | "zpFoundingCrew"
  | "official"
  | "crew2k"
  | "yearOneFam"
  | "crew5k"
  | "crew10k";

export interface TrustRoleInfo {
  /** Discord role ID (paste it in). */
  id: string;
  /** Role name exactly as it appears in the server. */
  name: string;
  /** Plain-English meaning shown in the trust pill and the FAQ. */
  meaning: string;
}

export const TRUST_ROLES: Record<TrustRoleKey, TrustRoleInfo> = {
  admin: { id: "758795481505202196", name: "Admin", meaning: "Server admin" },
  shivsainik: { id: "764479634703515670", name: "Shivsainik", meaning: "Server moderator" },
  youtubeMod: { id: "853263757802471454", name: "Youtube Mod", meaning: "Part of the mod team" },
  karyakarta: {
    id: "915599327269896193",
    name: "Karyakarta",
    meaning: "Trusted member, hand-picked by an admin",
  },
  zpFoundingCrew: {
    id: "1472120170528116839",
    name: "ZP Founding Crew",
    meaning: "Zaysplace team and members who build community projects",
  },
  official: {
    id: "860192674970861608",
    name: "Official",
    meaning: "Official panel member, such as creators and influencers the community team knows",
  },
  crew2k: {
    id: "846382760158953492",
    name: "2K Crew",
    meaning: "Joined before the server hit 2,000 members (the rarest OG role)",
  },
  yearOneFam: {
    id: "890623585381679104",
    name: "Year One Fam",
    meaning: "Joined in the server's first year (the server was created on 24 Sep 2020)",
  },
  crew5k: { id: "872368995347607572", name: "5K Crew", meaning: "Joined before the server hit 5,000 members" },
  crew10k: {
    id: "922433976797364244",
    name: "10K Crew",
    meaning: "Joined before the server hit 10,000 members",
  },
};

/**
 * Arcane level roles. Add every level role the server uses (1, 5, 10, 25, 50, 75, 100, 125).
 * A member's level = the highest level role they hold.
 */
export const LEVEL_ROLES: { level: number; id: string; name?: string }[] = [
  { level: 1, id: "860134009661292564", name: "Level 1 | Chindi" },
  { level: 5, id: "860190228948844564", name: "Level 5 | Normie" },
  { level: 10, id: "764478494927224832", name: "Level 10 | HarArmy" },
  { level: 25, id: "860191120834560040", name: "Level 25 | Jeera Aadmi" },
  { level: 50, id: "860192194445836308", name: "Level 50 | Heera Aadmi" },
  { level: 75, id: "860193876047691777", name: "Level 75 | Gendulmen" },
  { level: 100, id: "885002177951715338", name: "Level 100 | Dr. Lenduk" },
  { level: 125, id: "896768193492819998", name: "Level 125 | Super Lendis" },
];

/**
 * Discord roles that hand out a badge (not trust: these never change anyone's pill).
 * One role per badge; what each badge means lives in shared/badges.ts.
 */
export const BADGE_ROLE_IDS = {
  bugBounty: "1581994214496010282", // "Bug Bounty Hunter"
} as const;
