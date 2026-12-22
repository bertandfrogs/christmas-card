import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import type { GuestbookPage, PageContent } from "../../shared/guestbook";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import { fetchPages } from "./api";
import Editor from "./Editor";
import styles from "./Guestbook.module.css";
import PageView from "./PageView";
import { loadGuestbook, saveGuestbook } from "./storage";

/**
 * The guestbook: a notepad that opens over the scrapbook.
 * The top page is the visitor's own, to sign. Flipping it over shows everyone else's, newest first.
 */

/** A finger that moves less than this (in pixels) is a tap; one that moves further than SWIPE is a swipe. */
const TAP = 10;
const SWIPE = 40;
export default function GuestbookDialog() {
  const { has } = useStickers();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [toolsSlot, setToolsSlot] = useState<HTMLElement | null>(null);

  const [memory, setMemory] = useState(loadGuestbook);
  const [pages, setPages] = useState<GuestbookPage[] | null>(null);
  const [loadProblem, setLoadProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // While the visitor is writing on their page, the pages do not turn.
  // It is remembered with the page, so closing the guestbook and opening it again carries on where they were.
  const editing = memory.editing;
  // Which page is on top (0 is the visitor's own), and the page turn in progress.
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<{ from: number; forward: boolean } | null>(
    null,
  );
  // On opening, the top page lifts a little and settles, to show that the pages turn. Once is enough.
  const [peeked, setPeeked] = useState(false);

  // The notepad waits for the envelope to be opened, so it never sits on top of the sealed card.
  const cardOpen = has(SEAL_ID);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (cardOpen && dialog && !dialog.open) dialog.showModal();
  }, [cardOpen]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPages(controller.signal).then(
      (loaded) => {
        setPages(loaded);
        setLoadProblem(null);
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return;
        setLoadProblem(
          cause instanceof Error
            ? cause.message
            : "The guestbook could not be loaded.",
        );
      },
    );
    return () => controller.abort();
  }, [attempt]);

  /** Back to wherever the visitor was. A visitor who arrived by a guestbook link lands on the scrapbook. */
  const leave = () => {
    if (location.key === "default") void navigate("/", { replace: true });
    else void navigate(-1);
  };

  // A saved page that is no longer in the book (it was removed) counts as not signed.
  const mine = memory.pageId
    ? pages?.find((p) => p.id === memory.pageId)
    : undefined;
  const signed = pages ? Boolean(mine) : Boolean(memory.pageId);
  const others = (pages ?? []).filter((p) => p.id !== memory.pageId);
  const total = others.length + 1;

  const remember = (patch: {
    draft?: PageContent;
    pageId?: string;
    editing?: boolean;
  }) =>
    setMemory((current) => {
      const next = { ...current, ...patch };
      saveGuestbook(next);
      return next;
    });
  const setEditing = (editing: boolean) => remember({ editing });

  const onSaved = (page: GuestbookPage) => {
    const { name, message, signature, stickers, snowflakes } = page;
    remember({
      pageId: page.id,
      draft: { name, message, signature, stickers, snowflakes },
    });
    setPages((current) => [
      page,
      ...(current ?? []).filter((p) => p.id !== page.id),
    ]);
    setEditing(false);
  };

  const startEditing = () => {
    setPeeked(true);
    setEditing(true);
  };

  const cancel = () => {
    // A signed page goes back to how it was saved. An unsigned one keeps what was written, for next time.
    if (mine) {
      const { name, message, signature, stickers, snowflakes } = mine;
      remember({ draft: { name, message, signature, stickers, snowflakes } });
    }
    setEditing(false);
  };

  const turn = (forward: boolean) => {
    const next = index + (forward ? 1 : -1);
    if (editing || flip || next < 0 || next >= total) return;
    setPeeked(true);
    setFlip({ from: index, forward });
    setIndex(next);
  };
  const next = () => turn(true);
  const back = () => turn(false);

  // The page is picked up by its bottom edge, as on a real notepad: a swipe up or a tap on the
  // bottom half lifts it over the binding to the next page. A swipe down or a tap on the top half goes back.
  const press = useRef<{ id: number; x: number; y: number } | null>(null);
  const onPressStart = (e: PointerEvent<HTMLDivElement>) => {
    if (editing || (e.target as Element).closest("button")) return;
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPressEnd = (e: PointerEvent<HTMLDivElement>) => {
    const start = press.current;
    if (!start || start.id !== e.pointerId) return;
    press.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dy) >= SWIPE && Math.abs(dy) > Math.abs(dx)) {
      if (dy < 0) next();
      else back();
    } else if (Math.hypot(dx, dy) < TAP) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (e.clientY < rect.top + rect.height / 2) back();
      else next();
    }
  };

  /** A leaf is one sheet of the notepad. Only the top one shows, plus the one being turned. */
  const leafClass = (i: number) => {
    if (peeking) return i === 0 ? `${styles.leaf} ${styles.peek}` : styles.leaf;
    if (i !== index && i !== flip?.from) return `${styles.leaf} ${styles.away}`;
    if (flip?.forward && i === flip.from)
      return `${styles.leaf} ${styles.flipUp}`;
    if (flip && !flip.forward && i === index)
      return `${styles.leaf} ${styles.flipDown}`;
    return styles.leaf;
  };
  const peeking =
    !peeked &&
    cardOpen &&
    !editing &&
    !flip &&
    index === 0 &&
    others.length > 0;
  // While the top page peeks up, the one under it has to be there to be seen.
  const showing = [
    ...new Set([index, flip?.from ?? index, peeking ? 1 : index]),
  ].filter((i) => i > 0 && i <= others.length);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="guestbook-title"
      onClose={leave}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className={styles.notepad}>
        <header className={styles.binding}>
          <h2 id="guestbook-title">Guestbook</h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className={styles.description}>
          <h3>Leave a note for others to see!</h3>
        </div>

        <div
          className={`${styles.stack} ${editing ? "" : styles.turnable}`}
          role="group"
          aria-label={
            editing
              ? "Your page"
              : "Guestbook pages. Swipe, tap, or use the up and down arrow keys to turn them."
          }
          tabIndex={editing ? undefined : 0}
          onPointerDown={onPressStart}
          onPointerUp={onPressEnd}
          onPointerCancel={() => (press.current = null)}
          onKeyDown={(e) => {
            if (editing || e.target !== e.currentTarget) return;
            if (e.key === "ArrowDown") next();
            else if (e.key === "ArrowUp") back();
            else return;
            e.preventDefault();
          }}
          onAnimationEnd={(e) => {
            if (e.animationName.includes("flip")) setFlip(null);
            if (e.animationName.includes("peek")) setPeeked(true);
          }}
        >
          {editing ? (
            <Editor
              token={memory.token}
              initial={memory.draft}
              onDraft={(draft) => remember({ draft })}
              onSaved={onSaved}
              onCancel={cancel}
              leafClass={leafClass(0)}
              toolsSlot={toolsSlot}
            />
          ) : signed ? (
            <div className={leafClass(0)}>
              <PageView page={mine ?? memory.draft} number={1} />
            </div>
          ) : (
            <div className={leafClass(0)}>
              <div className={styles.sheet}>
                {/* The ruled lines of a page nobody has written on yet. */}
                <div
                  className={`${styles.message} ${styles.lines}`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className={styles.signHere}
                  onClick={startEditing}
                >
                  <PencilIcon />
                  Sign here
                </button>
                <span className={styles.pageNumber}>1</span>
              </div>
            </div>
          )}
          {showing.map((i) => (
            <div key={others[i - 1].id} className={leafClass(i)}>
              <PageView page={others[i - 1]} number={i + 1} />
            </div>
          ))}
        </div>

        {/* The editor puts its save and cancel buttons and the sticker tray here. */}
        <div ref={setToolsSlot} />

        {!editing && index === 0 && signed && (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.icon}
              onClick={startEditing}
              aria-label="Change my page"
            >
              <PencilIcon />
            </button>
          </div>
        )}

        {!editing && loadProblem && (
          <div className={styles.tools}>
            <p className={styles.problem} role="alert">
              {loadProblem}
            </p>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => setAttempt((n) => n + 1)}
              >
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5zM14.5 6l3 3" />
    </svg>
  );
}
