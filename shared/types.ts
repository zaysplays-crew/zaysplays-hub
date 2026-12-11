import type { TrustRoleKey } from "./discord-config";

export type QuestKind = "looking" | "hiring";
export type Engagement = "Full-time" | "Part-time" | "Freelance" | "Internship" | "Collab";
export type WorkMode = "Remote" | "On-site" | "Hybrid";

export const ENGAGEMENTS: Engagement[] = [
  "Full-time",
  "Part-time",
  "Freelance",
  "Internship",
  "Collab",
];
export const WORK_MODES: WorkMode[] = ["Remote", "On-site", "Hybrid"];

export const QUEST_KINDS: Record<QuestKind, { label: string; emoji: string; short: string }> = {
  looking: { label: "Looking for work", emoji: "🎒", short: "Looking" },
  hiring: { label: "Hiring / needs help", emoji: "📜", short: "Hiring" },
};

/** How long a card stays up before it needs renewing. */
export const QUEST_LIFETIME_DAYS = 30;

export interface Member {
  id: string;
  displayName: string;
  handle: string;
  /** Short bio shown on the back of the card. */
  bio: string;
  /** Used for the generated avatar colour (0-360). */
  avatarHue: number;
  accountCreatedAt: string; // ISO
  joinedServerAt: string; // ISO
  roleKeys: TrustRoleKey[];
  level: number;
  portfolioUrl?: string;
}

export interface Quest {
  id: string;
  kind: QuestKind;
  authorId: string;
  title: string;
  details: string;
  tags: string[];
  engagement: Engagement;
  workMode: WorkMode;
  location?: string;
  createdAt: string; // ISO
  expiresAt: string; // ISO
}
