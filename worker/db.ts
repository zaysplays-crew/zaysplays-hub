/** Database rows ↔ the shapes the front end uses. */
import { TRUST_ROLES, type TrustRoleKey } from "../shared/discord-config";
import { computeTrust, type TrustResult } from "../shared/trust";
import type { Engagement, Member, Quest, QuestKind, WorkMode } from "../shared/types";
import { avatarUrl } from "./discord";

export interface MemberRow {
  id: string;
  username: string;
  display_name: string;
  avatar_hash: string | null;
  bio: string;
  portfolio_url: string | null;
  role_keys: string;
  level: number;
  account_created_at: string;
  joined_server_at: string;
  last_login_at: string;
}

export interface QuestRow {
  id: string;
  author_id: string;
  kind: QuestKind;
  title: string;
  details: string;
  tags: string;
  engagement: Engagement;
  work_mode: WorkMode;
  location: string | null;
  created_at: string;
  expires_at: string;
}

function parseList(json: string): string[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function toMember(row: MemberRow): Member {
  const avatar = avatarUrl(row.id, row.avatar_hash);
  return {
    id: row.id,
    displayName: row.display_name,
    handle: row.username,
    bio: row.bio,
    avatarHue: Number(BigInt(row.id) % 360n),
    accountCreatedAt: row.account_created_at,
    joinedServerAt: row.joined_server_at,
    roleKeys: parseList(row.role_keys).filter((k): k is TrustRoleKey => k in TRUST_ROLES),
    level: row.level,
    ...(row.portfolio_url ? { portfolioUrl: row.portfolio_url } : {}),
    ...(avatar ? { avatarUrl: avatar } : {}),
  };
}

export function toQuest(row: QuestRow): Quest {
  return {
    id: row.id,
    kind: row.kind,
    authorId: row.author_id,
    title: row.title,
    details: row.details,
    tags: parseList(row.tags),
    engagement: row.engagement,
    workMode: row.work_mode,
    ...(row.location ? { location: row.location } : {}),
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

/** The same trust maths the front end uses (shared/trust.ts), run on the server for the gate. */
export function trustOfRow(row: MemberRow, now: Date = new Date()): TrustResult {
  const m = toMember(row);
  return computeTrust(
    {
      accountCreatedAt: new Date(m.accountCreatedAt),
      joinedServerAt: new Date(m.joinedServerAt),
      roleKeys: m.roleKeys,
      level: m.level,
    },
    now,
  );
}
