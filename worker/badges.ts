/** Giving (and taking back) badges, and the notice that goes with a new one. */
import { BADGE_KEYS, BADGES, type BadgeKey } from "../shared/badges";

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
