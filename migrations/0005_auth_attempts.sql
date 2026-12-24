-- One counter per caller and kind of request, for the sign-in and sign-up limits
-- (functions/lib/attempts.js). `key` is a keyed hash, so no IP address or email is stored.
CREATE TABLE auth_attempts (
  key           TEXT PRIMARY KEY,
  window_start  INTEGER NOT NULL,   -- unix seconds
  attempts      INTEGER NOT NULL
);
CREATE INDEX idx_auth_attempts_window ON auth_attempts(window_start);
