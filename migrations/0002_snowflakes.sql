-- JSON: paper snowflakes stuck on the page. Pages signed before these existed have none.
ALTER TABLE pages ADD COLUMN snowflakes TEXT NOT NULL DEFAULT '[]';
