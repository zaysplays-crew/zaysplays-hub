-- One-time: give members Local Express and L Plate if a quest still on file qualifies, with a notice.
UPDATE members SET badges = json_insert(badges, '$[#]', 'local-express')
 WHERE id IN (SELECT author_id FROM quests WHERE COALESCE(location, '') <> '')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'local-express');

UPDATE members SET badges = json_insert(badges, '$[#]', 'l-plate')
 WHERE id IN (SELECT author_id FROM quests WHERE kind = 'looking' AND engagement = 'Internship')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'l-plate');

INSERT INTO notifications (id, member_id, type, badge_key, created_at)
SELECT lower(hex(randomblob(16))), m.id, 'badge', b.value, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM members m, json_each(m.badges) b
 WHERE b.value IN ('local-express', 'l-plate')
   AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.member_id = m.id AND n.badge_key = b.value);
