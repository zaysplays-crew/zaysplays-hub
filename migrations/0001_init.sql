-- Side-Quest Board: members, login sessions, quests.
-- We store only what the board needs. No Discord access tokens are ever saved.

CREATE TABLE members (
  id                 TEXT PRIMARY KEY,            -- Discord user ID
  username           TEXT NOT NULL,
  display_name       TEXT NOT NULL,
  avatar_hash        TEXT,
  bio                TEXT NOT NULL DEFAULT '',
  portfolio_url      TEXT,
  role_keys          TEXT NOT NULL DEFAULT '[]',  -- JSON list of trust role keys (see shared/discord-config.ts)
  level              INTEGER NOT NULL DEFAULT 0,
  account_created_at TEXT NOT NULL,
  joined_server_at   TEXT NOT NULL,
  last_login_at      TEXT NOT NULL
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,                    -- SHA-256 of the cookie value; the raw token is never stored
  member_id  TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX sessions_member ON sessions(member_id);

CREATE TABLE quests (
  id         TEXT PRIMARY KEY,
  author_id  TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL CHECK (kind IN ('looking', 'hiring')),
  title      TEXT NOT NULL,
  details    TEXT NOT NULL,
  tags       TEXT NOT NULL DEFAULT '[]',          -- JSON list
  engagement TEXT NOT NULL,
  work_mode  TEXT NOT NULL,
  location   TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX quests_expires ON quests(expires_at);
CREATE INDEX quests_author ON quests(author_id);
