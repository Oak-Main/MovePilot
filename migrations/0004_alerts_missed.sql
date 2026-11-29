-- Extend the status CHECK while retaining existing alerts and their relationships.
CREATE TABLE alerts_new (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  timeline_id TEXT REFERENCES timelines(id) ON DELETE SET NULL,
  task_title  TEXT NOT NULL,
  phone       TEXT NOT NULL,
  send_at     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'scheduled'
              CHECK (status IN ('scheduled','sent','failed','cancelled','missed')),
  created_at  TEXT NOT NULL
);

INSERT INTO alerts_new (id, user_id, timeline_id, task_title, phone, send_at, status, created_at)
SELECT id, user_id, timeline_id, task_title, phone, send_at, status, created_at FROM alerts;

DROP TABLE alerts;
ALTER TABLE alerts_new RENAME TO alerts;
CREATE INDEX idx_alerts_user ON alerts(user_id);
