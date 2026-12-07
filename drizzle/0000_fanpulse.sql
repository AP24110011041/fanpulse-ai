CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE hubs (id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id), slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, bio TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE groups (id TEXT PRIMARY KEY, hub TEXT NOT NULL REFERENCES hubs(id), name TEXT NOT NULL, description TEXT NOT NULL, UNIQUE(hub,name));
--> statement-breakpoint
CREATE TABLE members (group_id TEXT NOT NULL REFERENCES groups(id), user_id TEXT NOT NULL REFERENCES users(id), PRIMARY KEY(group_id,user_id));
--> statement-breakpoint
CREATE TABLE pitches (id TEXT PRIMARY KEY, hub TEXT NOT NULL REFERENCES hubs(id), group_id TEXT REFERENCES groups(id), author TEXT NOT NULL REFERENCES users(id), title TEXT NOT NULL, body TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('idea','private')), created INTEGER NOT NULL, review TEXT);
--> statement-breakpoint
CREATE TABLE votes (pitch TEXT NOT NULL REFERENCES pitches(id), user_id TEXT NOT NULL REFERENCES users(id), PRIMARY KEY(pitch,user_id));
--> statement-breakpoint
CREATE TABLE comments (id TEXT PRIMARY KEY, pitch TEXT NOT NULL REFERENCES pitches(id), author TEXT NOT NULL REFERENCES users(id), body TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE actions (id TEXT PRIMARY KEY, pitch TEXT UNIQUE NOT NULL REFERENCES pitches(id), hub TEXT NOT NULL REFERENCES hubs(id), title TEXT NOT NULL, next_step TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE volunteers (action TEXT NOT NULL REFERENCES actions(id), user_id TEXT NOT NULL REFERENCES users(id), PRIMARY KEY(action,user_id));
--> statement-breakpoint
CREATE TABLE limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX pitch_hub_time ON pitches(hub,created DESC);
--> statement-breakpoint
CREATE INDEX comments_pitch_time ON comments(pitch,created);
--> statement-breakpoint
CREATE INDEX session_expiry ON sessions(expires);
