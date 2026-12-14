/** Giving (and taking back) badges, and the notice that goes with a new one. */
import { BADGE_KEYS, BADGES, type BadgeKey } from "../shared/badges";
import { CURRENT_VERSION } from "../shared/changelog";

/** Versions 0.x are early access (see shared/changelog.ts); 1.0.0 is the launch. */
export const EARLY_ACCESS = CURRENT_VERSION.startsWith("0.");

/**
 * Adds the badge if the member doesn't have it, with one notice the first time only.
 * `again` replaces the old notice with a fresh unread one (used to test the pop-up).
 */
export async function awardBadge(
  db: D1Database,
  memberId: string,
  key: BadgeKey,
  { again = false }: { again?: boolean } = {},
): Promise<void> {
  const statements = [
    db
      .prepare(
        `UPDATE members SET badges = json_insert(badges, '$[#]', ?)
         WHERE id = ? AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = ?)`,
      )
      .bind(key, memberId, key),
  ];
  if (again) {
    statements.push(
      db.prepare("DELETE FROM notifications WHERE member_id = ? AND badge_key = ?").bind(memberId, key),
    );
  }
  statements.push(
    db
      .prepare(
        `INSERT INTO notifications (id, member_id, type, badge_key, created_at)
         SELECT ?, ?, 'badge', ?, ?
         WHERE NOT EXISTS (SELECT 1 FROM notifications WHERE member_id = ? AND badge_key = ?)`,
      )
      .bind(crypto.randomUUID(), memberId, key, new Date().toISOString(), memberId, key),
  );
  await db.batch(statements);
}

/** At login: badges that come from Discord roles follow the roles. Others are left alone. */
export async function syncRoleBadges(db: D1Database, memberId: string, roleIds: string[]): Promise<void> {
  for (const key of BADGE_KEYS) {
    const { roleId } = BADGES[key];
    if (!roleId) continue;
    if (roleIds.includes(roleId)) {
      await awardBadge(db, memberId, key);
    } else {
      await db
        .prepare(
          `UPDATE members
           SET badges = (SELECT json_group_array(value) FROM json_each(members.badges) WHERE value <> ?)
           WHERE id = ?`,
        )
        .bind(key, memberId)
        .run();
    }
  }
}

/** For badges earned by doing something. A badge hiccup must never fail the thing itself. */
export async function tryAward(
  db: D1Database,
  memberId: string,
  keys: BadgeKey[],
  options: { again?: boolean } = {},
): Promise<void> {
  try {
    for (const key of keys) await awardBadge(db, memberId, key, options);
  } catch (err) {
    console.error("badge award failed:", err instanceof Error ? err.message : "unknown");
  }
}

/**
 * Tallies one turned card (only the number, never whose card) and gives the secret badge once the
 * goal is reached. Returns whether the member now has enough.
 */
export async function countFlip(db: D1Database, memberId: string, goal: number): Promise<boolean> {
  const row = await db
    .prepare("UPDATE members SET card_flips = MIN(card_flips + 1, ?) WHERE id = ? RETURNING card_flips")
    .bind(goal, memberId)
    .first<{ card_flips: number }>();
  if (!row || row.card_flips < goal) return false;
  await tryAward(db, memberId, ["double-take"]);
  return true;
}
