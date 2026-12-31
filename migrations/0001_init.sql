CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  shelf TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX posts_by_shelf ON posts (published, shelf, created_at);

-- post_id is NULL for a private note to Roopa from the home page.
CREATE TABLE comments (
  id INTEGER PRIMARY KEY,
  post_id INTEGER REFERENCES posts (id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  feeling TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX comments_by_post ON comments (post_id, approved);

-- Daily limits. Visitors are counted by a hash whose salt is deleted the next day; no IP address is stored.
CREATE TABLE salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
CREATE TABLE hits (day TEXT NOT NULL, who TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, who));
