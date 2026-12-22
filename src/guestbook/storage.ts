import { EMPTY_PAGE, isToken, parsePageContent, type PageContent } from "../../shared/guestbook";

const KEY = "christmas-card:v1:guestbook";

export type GuestbookMemory = {
  /** This browser's private key to its one page. Never shown, only sent when saving. */
  token: string;
  /** What the visitor has written so far, saved or not. */
  draft: PageContent;
  /** The id of the page once it has been saved. */
  pageId: string | null;
  /** Whether the visitor was in the middle of writing. Closing the guestbook does not end that. */
  editing: boolean;
};

function newToken(): string {
  // randomUUID only exists on https and localhost. This also works on a phone testing over the home network.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Used when the browser will not store anything (private mode): the page then lasts until reload.
let fallback: GuestbookMemory | null = null;

export function loadGuestbook(): GuestbookMemory {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (typeof raw === "object" && raw !== null) {
      const { token, draft, pageId, editing } = raw as Record<string, unknown>;
      if (isToken(token)) {
        const parsed = parsePageContent(draft, { draft: true });
        return {
          token,
          draft: parsed.ok ? parsed.value : EMPTY_PAGE,
          pageId: typeof pageId === "string" ? pageId : null,
          editing: editing === true,
        };
      }
    }
  } catch {
    // Unreadable or unavailable storage: start fresh below.
  }
  fallback ??= { token: newToken(), draft: EMPTY_PAGE, pageId: null, editing: false };
  saveGuestbook(fallback);
  return fallback;
}

export function saveGuestbook(memory: GuestbookMemory): void {
  fallback = memory;
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // See `fallback`.
  }
}
