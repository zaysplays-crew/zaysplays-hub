-- Posting badges count the different days (India time) a member has posted on.
ALTER TABLE members ADD COLUMN days_posted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE members ADD COLUMN last_posted_day TEXT;  -- YYYY-MM-DD

-- Start from the quests still on file. Anyone holding the first-post badge has posted at least once.
UPDATE members
   SET days_posted = (SELECT COUNT(DISTINCT date(created_at, '+330 minutes'))
                        FROM quests WHERE author_id = members.id),
       last_posted_day = (SELECT MAX(date(created_at, '+330 minutes'))
                            FROM quests WHERE author_id = members.id);
UPDATE members SET days_posted = 1
 WHERE days_posted = 0
   AND EXISTS (SELECT 1 FROM json_each(members.badges) WHERE value = 'first-post');
