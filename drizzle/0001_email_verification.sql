ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0 CHECK(email_verified IN (0,1));
--> statement-breakpoint
CREATE TABLE auth_challenges (
 id TEXT PRIMARY KEY,
 email_key TEXT NOT NULL UNIQUE,
 mac TEXT NOT NULL,
 payload TEXT NOT NULL,
 expires INTEGER NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX auth_challenge_expiry ON auth_challenges(expires);
