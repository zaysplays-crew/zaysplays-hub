-- Optional price on a quest (whole rupees) and Crew pins.
ALTER TABLE quests ADD COLUMN price_amount INTEGER;
ALTER TABLE quests ADD COLUMN price_unit TEXT;
ALTER TABLE quests ADD COLUMN pinned_at TEXT;
