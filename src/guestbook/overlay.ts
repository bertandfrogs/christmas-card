import { useLocation, type Location } from "react-router";

export const GUESTBOOK_PATH = "/guestbook";

/** What a link to the guestbook carries: the page it was opened from, which stays on show beneath it. */
export type OverlayState = { background?: Location };

/**
 * The page to show. That is the current address, except while the guestbook is open:
 * then it is the page the guestbook was opened over, or the card when it was opened directly.
 */
export function usePageLocation(): Location {
  const location = useLocation();
  if (location.pathname !== GUESTBOOK_PATH) return location;
  const background = (location.state as OverlayState | null)?.background;
  return background ?? { ...location, pathname: "/", search: "", hash: "", state: null };
}
