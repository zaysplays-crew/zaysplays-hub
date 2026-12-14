-- Turning cards over is tallied for a badge: only the number, never whose cards.
ALTER TABLE members ADD COLUMN card_flips INTEGER NOT NULL DEFAULT 0;

-- One-time: anyone already at level 50 or above gets Half Century, with a notice.
UPDATE members SET badges = json_insert(badges, '$[#]', 'half-century')
 WHERE level >= 50
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'half-century');

INSERT INTO notifications (id, member_id, type, badge_key, created_at)
SELECT lower(hex(randomblob(16))), m.id, 'badge', b.value, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM members m, json_each(m.badges) b
 WHERE b.value = 'half-century'
   AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.member_id = m.id AND n.badge_key = b.value);
