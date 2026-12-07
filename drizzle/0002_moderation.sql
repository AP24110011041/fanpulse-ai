ALTER TABLE pitches ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1));
--> statement-breakpoint
CREATE TABLE reports (
 pitch TEXT NOT NULL REFERENCES pitches(id),
 reporter TEXT NOT NULL REFERENCES users(id),
 reason TEXT NOT NULL,
 created INTEGER NOT NULL,
 PRIMARY KEY(pitch,reporter)
);
