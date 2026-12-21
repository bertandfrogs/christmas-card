import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  LIMITS,
  PAGE_UNITS,
  parsePageContent,
  type GuestbookPage,
  type PageContent,
  type PlacedSticker,
} from "../../shared/guestbook";
import {
  getSticker,
  isStickerId,
  STICKERS,
  type StickerId,
} from "../data/stickers";
import { useStickers } from "../stickers/context";
import StickerArt from "../stickers/StickerArt";
import { savePage } from "./api";
import styles from "./Guestbook.module.css";
import { stickerPosition } from "./place";
import SignaturePad from "./SignaturePad";

type Props = {
  token: string;
  initial: PageContent;
  /** Called on every change, so the page survives a reload. */
  onDraft: (page: PageContent) => void;
  onSaved: (page: GuestbookPage) => void;
  onCancel: () => void;
  /** Classes for the leaf of the notepad that holds the page (it flips with the others). */
  leafClass: string;
  /** Where the save and cancel buttons and the sticker tray go, below the notepad's pages. */
  toolsSlot: HTMLElement | null;
};

/** How close to the edge a sticker's center may go, in page units. */
const EDGE = { x: 70, y: 60 };
const clamp = (value: number, edge: number) =>
  Math.round(Math.min(PAGE_UNITS - edge, Math.max(edge, value)));
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Write a note, sign it, and decorate it with the stickers found so far. */
export default function Editor({
  token,
  initial,
  onDraft,
  onSaved,
  onCancel,
  leafClass,
  toolsSlot,
}: Props) {
  const { found } = useStickers();
  const [page, setPage] = useState(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    index: number;
    pointerId: number;
    dx: number;
    dy: number;
  } | null>(null);

  const draftRef = useRef(onDraft);
  useEffect(() => {
    draftRef.current = onDraft;
  });
  useEffect(() => {
    draftRef.current(page);
  }, [page]);

  const change = (patch: Partial<PageContent>) => {
    setProblem(null);
    setPage((current) => ({ ...current, ...patch }));
  };

  const changeSticker = (index: number, patch: Partial<PlacedSticker>) =>
    change({
      stickers: page.stickers.map((s, i) =>
        i === index ? { ...s, ...patch } : s,
      ),
    });

  const removeSticker = (index: number) => {
    setSelected(null);
    change({ stickers: page.stickers.filter((_, i) => i !== index) });
  };

  const stickersFull = page.stickers.length >= LIMITS.stickers;

  const addSticker = (id: StickerId) => {
    if (stickersFull) return;
    const sticker: PlacedSticker = {
      id,
      x: Math.round(between(250, 750)),
      y: Math.round(between(300, 600)),
      tilt: Math.round(between(-14, 14)),
    };
    setSelected(page.stickers.length);
    change({ stickers: [...page.stickers, sticker] });
  };

  const toPage = (e: PointerEvent) => {
    const rect = sheetRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PAGE_UNITS,
      y: ((e.clientY - rect.top) / rect.height) * PAGE_UNITS,
    };
  };

  const startDrag = (index: number, e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSelected(index);
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = toPage(e);
    const sticker = page.stickers[index];
    drag.current = {
      index,
      pointerId: e.pointerId,
      dx: sticker.x - point.x,
      dy: sticker.y - point.y,
    };
  };

  const moveDrag = (index: number, e: PointerEvent) => {
    const state = drag.current;
    if (!state || state.index !== index || state.pointerId !== e.pointerId)
      return;
    const point = toPage(e);
    changeSticker(index, {
      x: clamp(point.x + state.dx, EDGE.x),
      y: clamp(point.y + state.dy, EDGE.y),
    });
  };

  const endDrag = (e: PointerEvent) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null;
  };

  const onStickerKey = (index: number, e: KeyboardEvent) => {
    const sticker = page.stickers[index];
    const step = e.shiftKey ? 50 : 15;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (e.key in moves) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      changeSticker(index, {
        x: clamp(sticker.x + dx, EDGE.x),
        y: clamp(sticker.y + dy, EDGE.y),
      });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      removeSticker(index);
    }
  };

  const submit = async () => {
    if (saving) return;
    const parsed = parsePageContent(page);
    if (!parsed.ok) {
      setProblem(parsed.error);
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      onSaved(await savePage(token, parsed.value));
    } catch (cause) {
      setProblem(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Please try again.",
      );
      setSaving(false);
    }
  };

  const tray = STICKERS.filter((s) => found.has(s.id));
  const chosen = selected !== null ? page.stickers[selected] : undefined;

  return (
    <>
      <div className={leafClass}>
        <div
          ref={sheetRef}
          className={`${styles.sheet} ${styles.editing}`}
          onPointerDown={() => setSelected(null)}
        >
          <textarea
            className={`${styles.message} ${styles.lines}`}
            value={page.message}
            placeholder="Write a note…"
            aria-label="Your note"
            maxLength={LIMITS.message}
            rows={LIMITS.messageLines}
            onChange={(e) => {
              const el = e.currentTarget;
              // Typing stops where the paper does, so the note looks the same to everyone.
              const overflows =
                el.scrollHeight > el.clientHeight + 2 ||
                el.value.split("\n").length > LIMITS.messageLines;
              if (overflows && el.value.length > page.message.length) return;
              change({ message: el.value });
            }}
          />
          <input
            className={styles.name}
            type="text"
            value={page.name}
            placeholder="Your name"
            aria-label="Your name"
            maxLength={LIMITS.name}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(e) => change({ name: e.currentTarget.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
          <div className={styles.ink}>
            <SignaturePad
              value={page.signature}
              onChange={(signature) => change({ signature })}
            />
          </div>
          <span className={styles.pageNumber}>1</span>

          {page.stickers.map(
            (sticker, i) =>
              isStickerId(sticker.id) && (
                <button
                  key={i}
                  type="button"
                  className={`${styles.placed} ${styles.movable} ${selected === i ? styles.selected : ""}`}
                  style={stickerPosition(sticker)}
                  aria-label={`${getSticker(sticker.id).name} sticker. Drag or use the arrow keys to move it. Press Delete to take it off.`}
                  onPointerDown={(e) => startDrag(i, e)}
                  onPointerMove={(e) => moveDrag(i, e)}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onFocus={() => setSelected(i)}
                  onKeyDown={(e) => onStickerKey(i, e)}
                >
                  <StickerArt id={sticker.id} />
                </button>
              ),
          )}
          {chosen && (
            <button
              type="button"
              className={styles.remove}
              // On the sticker's top right corner, pulled in where that would fall off the page.
              style={{
                left: `${Math.min(94, (chosen.x / PAGE_UNITS) * 100 + 10)}%`,
                top: `${Math.max(5, (chosen.y / PAGE_UNITS) * 100 - 8)}%`,
              }}
              aria-label="Take this sticker off"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => removeSticker(selected!)}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {toolsSlot &&
        createPortal(
          <div className={styles.tools}>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.icon}
                onClick={onCancel}
                disabled={saving}
                aria-label="Cancel"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <button
                type="button"
                className={`${styles.icon} ${styles.save}`}
                onClick={submit}
                disabled={saving}
                aria-label={saving ? "Saving" : "Save my page"}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </button>
            </div>

            <p className={styles.problem} role="alert">
              {problem}
            </p>

            {tray.length > 0 && (
              <section
                className={styles.tray}
                aria-labelledby="guestbook-stickers"
              >
                <h3 id="guestbook-stickers">Stickers</h3>
                <ul>
                  {tray.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => addSticker(s.id)}
                        disabled={stickersFull}
                        aria-label={`Add the ${s.name} sticker`}
                      >
                        <StickerArt id={s.id} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>,
          toolsSlot,
        )}
    </>
  );
}
