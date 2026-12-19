import type { GuestbookPage, PageContent } from "../../shared/guestbook";

const OFFLINE = "Could not reach the guestbook. Check your connection and try again.";

async function call<T>(input: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(input, init);
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") throw cause;
    throw new Error(OFFLINE, { cause });
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok || typeof body !== "object" || body === null) {
    const message = (body as { error?: unknown } | null)?.error;
    throw new Error(typeof message === "string" ? message : OFFLINE);
  }
  return body as T;
}

/** Every page in the guestbook, newest first. */
export async function fetchPages(signal?: AbortSignal): Promise<GuestbookPage[]> {
  const { pages } = await call<{ pages: GuestbookPage[] }>("/api/guestbook", { signal });
  return pages;
}

/** Saves this browser's page. Saving again with the same token replaces it. */
export async function savePage(token: string, page: PageContent): Promise<GuestbookPage> {
  const { page: saved } = await call<{ page: GuestbookPage }>("/api/guestbook", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, page }),
  });
  return saved;
}
