/** Database rows ↔ the shapes the front end uses. */
import { isBadgeKey } from "../shared/badges";
import { TRUST_ROLES, type TrustRoleKey } from "../shared/discord-config";
import { isPrice } from "../shared/price";
import { computeTrust, type TrustResult } from "../shared/trust";
import type { Engagement, Member, Notice, Quest, QuestKind, WorkMode } from "../shared/types";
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
  badges: string;
  /** Different days this member has posted on (India time), and the last one counted. */
  days_posted: number;
  last_posted_day: string | null;
  /** Times this member has turned a card over, up to the Double Take goal. Only the number. */
  card_flips: number;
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
  price_amount: number | null;
  price_unit: string | null;
  created_at: string;
  expires_at: string;
  pinned_at: string | null;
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
    badges: parseList(row.badges).filter(isBadgeKey),
    ...(row.portfolio_url ? { portfolioUrl: row.portfolio_url } : {}),
    ...(avatar ? { avatarUrl: avatar } : {}),
  };
}

export function toQuest(row: QuestRow): Quest {
  const price = { amount: row.price_amount, unit: row.price_unit };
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
    ...(isPrice(price) ? { price } : {}),
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    ...(row.pinned_at ? { pinnedAt: row.pinned_at } : {}),
  };
}

export interface NoticeRow {
  id: string;
  badge_key: string;
  created_at: string;
  read_at: string | null;
}

/** Notices for badges that no longer exist are skipped. */
export function toNotices(rows: NoticeRow[]): Notice[] {
  return rows.flatMap((r) =>
    isBadgeKey(r.badge_key)
      ? [{ id: r.id, badge: r.badge_key, createdAt: r.created_at, ...(r.read_at ? { readAt: r.read_at } : {}) }]
      : [],
  );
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
