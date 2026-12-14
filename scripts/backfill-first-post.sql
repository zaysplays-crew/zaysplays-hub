-- One-off: give the first-post badge (and its notice) to everyone who already has a quest.
-- Run by hand once the badge has been checked on the live site. Safe to run twice.
--   npx wrangler d1 execute sidequests-board --remote --file=scripts/backfill-first-post.sql
UPDATE members SET badges = json_insert(badges, '$[#]', 'first-post')
 WHERE id IN (SELECT author_id FROM quests)
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'first-post');

INSERT INTO notifications (id, member_id, type, badge_key, created_at)
SELECT lower(hex(randomblob(16))), m.id, 'badge', 'first-post', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM members m
 WHERE m.id IN (SELECT author_id FROM quests)
   AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.member_id = m.id AND n.badge_key = 'first-post');
