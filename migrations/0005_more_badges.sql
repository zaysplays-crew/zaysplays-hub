-- One-time: give members the new badges they already qualify for, with a notice for each.
-- (Early Bird is for anyone who has posted during early access. Taken-down quests are deleted,
-- so the first-post badge counts as proof too.)
UPDATE members SET badges = json_insert(badges, '$[#]', 'early-bird')
 WHERE (id IN (SELECT author_id FROM quests)
        OR EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'first-post'))
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'early-bird');

UPDATE members SET badges = json_insert(badges, '$[#]', 'meter-down')
 WHERE id IN (SELECT author_id FROM quests WHERE kind = 'looking')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'meter-down');

UPDATE members SET badges = json_insert(badges, '$[#]', 'shutter-up')
 WHERE id IN (SELECT author_id FROM quests WHERE kind = 'hiring')
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'shutter-up');

UPDATE members SET badges = json_insert(badges, '$[#]', 'nice-to-meet-you')
 WHERE COALESCE(bio, '') <> ''
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'nice-to-meet-you');

UPDATE members SET badges = json_insert(badges, '$[#]', 'show-dont-tell')
 WHERE COALESCE(portfolio_url, '') <> ''
   AND NOT EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'show-dont-tell');

INSERT INTO notifications (id, member_id, type, badge_key, created_at)
SELECT lower(hex(randomblob(16))), m.id, 'badge', b.value, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM members m, json_each(m.badges) b
 WHERE b.value IN ('early-bird', 'meter-down', 'shutter-up', 'nice-to-meet-you', 'show-dont-tell')
   AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.member_id = m.id AND n.badge_key = b.value);
