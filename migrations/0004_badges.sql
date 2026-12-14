-- Badges on the back of a member's cards, and the notices about earning them.
ALTER TABLE members ADD COLUMN badges TEXT NOT NULL DEFAULT '[]';  -- JSON list of badge keys (shared/badges.ts)

CREATE TABLE notifications (
  id         TEXT PRIMARY KEY,
  member_id  TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,      -- 'badge'
  badge_key  TEXT NOT NULL,
  created_at TEXT NOT NULL,
  read_at    TEXT
);
CREATE INDEX notifications_member ON notifications(member_id, created_at);
