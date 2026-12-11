-- migration for pre-existing databases (before ai_consent_at existed)
ALTER TABLE users ADD COLUMN ai_consent_at TEXT;
