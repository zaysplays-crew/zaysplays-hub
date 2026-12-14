-- One-time: give members the four newer badges they already qualify for, with a notice for each.
-- (Taken-down quests are deleted, so only quests still on file and badges already held count.)
UPDATE members SET badges = json_insert(badges, '$[#]', 'both-sides')
 WHERE EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'meter-down')
   AND EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'shutter-up')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'both-sides');

UPDATE members SET badges = json_insert(badges, '$[#]', 'price-tag')
 WHERE id IN (SELECT author_id FROM quests WHERE price_amount IS NOT NULL)
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'price-tag');

UPDATE members SET badges = json_insert(badges, '$[#]', 'front-page')
 WHERE id IN (SELECT author_id FROM quests WHERE pinned_at IS NOT NULL)
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'front-page');

UPDATE members SET badges = json_insert(badges, '$[#]', 'pyjama-shift')
 WHERE id IN (SELECT author_id FROM quests WHERE work_mode = 'Remote')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'pyjama-shift');

INSERT INTO notifications (id, member_id, type, badge_key, created_at)
SELECT lower(hex(randomblob(16))), m.id, 'badge', b.value, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM members m, json_each(m.badges) b
 WHERE b.value IN ('both-sides', 'price-tag', 'front-page', 'pyjama-shift')
   AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.member_id = m.id AND n.badge_key = b.value);
