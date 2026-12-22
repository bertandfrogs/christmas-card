import { isToken, parsePageContent, type GuestbookPage } from "../shared/guestbook";

/**
 * The guestbook API. Everything else on the site is static files.
 *
 *   GET    /api/guestbook        every page, newest first
 *   PUT    /api/guestbook        save this browser's page: { token, page }
 *   DELETE /api/guestbook/:id    remove a page (needs the admin secret)
 */

interface Env {
  DB: D1Database;
  /** Set with `npx wrangler secret put ADMIN_SECRET`. Deleting is off until it is set. */
  ADMIN_SECRET?: string;
}

/** Largest request body accepted, in bytes. A full page is well under this. */
const MAX_BODY = 64 * 1024;
/** Pages shown, and the most the guestbook will hold. */
const MAX_PAGES = 500;

type Row = {
  id: string;
  name: string;
  message: string;
  signature: string;
  stickers: string;
  snowflakes: string;
  created_at: number;
  updated_at: number;
};

const COLUMNS = "id, name, message, signature, stickers, snowflakes, created_at, updated_at";

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function error(message: string, status: number): Response {
  return json({ error: message }, status);
}

function toPage(row: Row): GuestbookPage {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    signature: JSON.parse(row.signature),
    stickers: JSON.parse(row.stickers),
    snowflakes: JSON.parse(row.snowflakes),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two secrets without leaking, through timing, how much of a guess was right. */
async function sameSecret(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i);
  return diff === 0;
}

async function listPages(env: Env): Promise<Response> {
  const { results } = await env.DB.prepare(`SELECT ${COLUMNS} FROM pages ORDER BY created_at DESC LIMIT ?`)
    .bind(MAX_PAGES)
    .all<Row>();
  return json({ pages: results.map(toPage) });
}

async function savePage(request: Request, env: Env): Promise<Response> {
  if (!request.headers.get("Content-Type")?.includes("application/json")) {
    return error("Send the page as JSON.", 415);
  }
  const text = await request.text();
  if (text.length > MAX_BODY) return error("That page is too big.", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return error("That page could not be read.", 400);
  }
  const { token, page } = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (!isToken(token)) return error("That page could not be read.", 400);

  const parsed = parsePageContent(page);
  if (!parsed.ok) return error(parsed.error, 400);
  const content = parsed.value;

  const tokenHash = await sha256(token);
  const existing = await env.DB.prepare("SELECT id FROM pages WHERE token_hash = ?").bind(tokenHash).first<{ id: string }>();
  if (!existing) {
    const total = await env.DB.prepare("SELECT COUNT(*) AS n FROM pages").first<{ n: number }>();
    if ((total?.n ?? 0) >= MAX_PAGES) return error("The guestbook is full!", 507);
  }

  const now = Date.now();
  // The same token always lands on the same row, so two saves at once cannot make two pages.
  const row = await env.DB.prepare(
    `INSERT INTO pages (id, token_hash, name, message, signature, stickers, snowflakes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (token_hash) DO UPDATE SET
       name = excluded.name,
       message = excluded.message,
       signature = excluded.signature,
       stickers = excluded.stickers,
       snowflakes = excluded.snowflakes,
       updated_at = excluded.updated_at
     RETURNING ${COLUMNS}`,
  )
    .bind(
      crypto.randomUUID(),
      tokenHash,
      content.name,
      content.message,
      JSON.stringify(content.signature),
      JSON.stringify(content.stickers),
      JSON.stringify(content.snowflakes),
      now,
      now,
    )
    .first<Row>();

  if (!row) return error("The page could not be saved.", 500);
  return json({ page: toPage(row) }, existing ? 200 : 201);
}

async function deletePage(request: Request, env: Env, id: string): Promise<Response> {
  const given = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!env.ADMIN_SECRET || !given || !(await sameSecret(given, env.ADMIN_SECRET))) {
    return error("Not allowed.", 403);
  }
  const result = await env.DB.prepare("DELETE FROM pages WHERE id = ?").bind(id).run();
  return result.meta.changes > 0 ? json({ deleted: id }) : error("No such page.", 404);
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === "/api/guestbook") {
        if (request.method === "GET") return await listPages(env);
        if (request.method === "PUT") return await savePage(request, env);
        return error("Method not allowed.", 405);
      }
      const match = /^\/api\/guestbook\/([A-Za-z0-9-]{1,64})$/.exec(pathname);
      if (match) {
        if (request.method === "DELETE") return await deletePage(request, env, match[1]);
        return error("Method not allowed.", 405);
      }
      return error("Not found.", 404);
    } catch (cause) {
      console.error(cause);
      return error("Something went wrong. Please try again.", 500);
    }
  },
} satisfies ExportedHandler<Env>;
