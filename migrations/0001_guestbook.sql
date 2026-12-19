-- One row per guestbook page. A browser can only ever own one: its token is unique.
CREATE TABLE pages (
  -- Public id, safe to show to anyone.
  id TEXT PRIMARY KEY,
  -- SHA-256 of the browser's private token. Saving again with the same token replaces the page.
  token_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  -- JSON: pen strokes of the signature.
  signature TEXT NOT NULL,
  -- JSON: stickers placed on the page.
  stickers TEXT NOT NULL,
  -- Milliseconds since 1970.
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX pages_created_at ON pages (created_at DESC);
