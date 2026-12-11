-- Counts how often something has been done in a time window, to stop hammering.
-- Rows are tiny and tidied up automatically once their window is over.
CREATE TABLE rate_limits (
  key        TEXT NOT NULL,      -- "<rule>:<member id or hashed IP>"
  window     INTEGER NOT NULL,   -- which time window this count belongs to
  count      INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,   -- unix seconds; the row can be deleted after this
  PRIMARY KEY (key, window)
);
CREATE INDEX rate_limits_expires ON rate_limits(expires_at);
