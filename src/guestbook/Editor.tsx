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
  type PlacedSnowflake,
  type PlacedSticker,
} from "../../shared/guestbook";
import {
  getSticker,
  isStickerId,
  STICKERS,
  type StickerId,
} from "../data/stickers";
import { compactCuts } from "../snowflakes/compact";
import { useSavedSnowflakes } from "../snowflakes/gallery";
import { useStickers } from "../stickers/context";
import StickerArt from "../stickers/StickerArt";
import { savePage } from "./api";
import styles from "./Guestbook.module.css";
import { stickerPosition } from "./place";
import SignaturePad from "./SignaturePad";
import SnowflakeArt from "./SnowflakeArt";

/** Something stuck on the page: which list it is in, and where in that list. */
type Kind = "stickers" | "snowflakes";
type Placed = { kind: Kind; index: number };
type Spot = { x: number; y: number; tilt: number };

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
  const mySnowflakes = useSavedSnowflakes();
  const [selected, setSelected] = useState<Placed | null>(null);
  const [tab, setTab] = useState<Kind>("stickers");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    kind: Kind;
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

  const isSelected = (kind: Kind, index: number) =>
    selected?.kind === kind && selected.index === index;

  const moveTo = ({ kind, index }: Placed, spot: Partial<Spot>) =>
    change({
      [kind]: page[kind].map((item, i) =>
        i === index ? { ...item, ...spot } : item,
      ),
    });

  const remove = ({ kind, index }: Placed) => {
    setSelected(null);
    change({ [kind]: page[kind].filter((_, i) => i !== index) });
  };

  /** Somewhere near the middle of the page, at a slight angle. */
  const somewhere = (): Spot => ({
    x: Math.round(between(250, 750)),
    y: Math.round(between(300, 600)),
    tilt: Math.round(between(-14, 14)),
  });

  const stickersFull = page.stickers.length >= LIMITS.stickers;
  const snowflakesFull = page.snowflakes.length >= LIMITS.snowflakes;

  const addSticker = (id: StickerId) => {
    if (stickersFull) return;
    const sticker: PlacedSticker = { id, ...somewhere() };
    setSelected({ kind: "stickers", index: page.stickers.length });
    change({ stickers: [...page.stickers, sticker] });
  };

  const addSnowflake = (cuts: readonly string[]) => {
    if (snowflakesFull) return;
    // The page keeps its own, smaller copy of the snowflake, so everyone who reads the guestbook can see it.
    const small = compactCuts(cuts);
    if (!small) {
      setProblem("That snowflake is too detailed for the guestbook. Try one with fewer cuts.");
      return;
    }
    const snowflake: PlacedSnowflake = { cuts: small, ...somewhere() };
    setSelected({ kind: "snowflakes", index: page.snowflakes.length });
    change({ snowflakes: [...page.snowflakes, snowflake] });
  };

  const toPage = (e: PointerEvent) => {
    const rect = sheetRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PAGE_UNITS,
      y: ((e.clientY - rect.top) / rect.height) * PAGE_UNITS,
    };
  };

  const startDrag = (item: Placed, e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSelected(item);
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = toPage(e);
    const spot = page[item.kind][item.index];
    drag.current = {
      ...item,
      pointerId: e.pointerId,
      dx: spot.x - point.x,
      dy: spot.y - point.y,
    };
  };

  const moveDrag = (item: Placed, e: PointerEvent) => {
    const state = drag.current;
    if (
      !state ||
      state.kind !== item.kind ||
      state.index !== item.index ||
      state.pointerId !== e.pointerId
    )
      return;
    const point = toPage(e);
    moveTo(item, {
      x: clamp(point.x + state.dx, EDGE.x),
      y: clamp(point.y + state.dy, EDGE.y),
    });
  };

  const endDrag = (e: PointerEvent) => {
    if (drag.current?.pointerId === e.pointerId) drag.current = null;
  };

  const onPlacedKey = (item: Placed, e: KeyboardEvent) => {
    const spot = page[item.kind][item.index];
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
      moveTo(item, {
        x: clamp(spot.x + dx, EDGE.x),
        y: clamp(spot.y + dy, EDGE.y),
      });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove(item);
    }
  };

  /** What a sticker or snowflake on the page needs to be picked up, moved and taken off. */
  const handles = (item: Placed) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => startDrag(item, e),
    onPointerMove: (e: PointerEvent) => moveDrag(item, e),
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onFocus: () => setSelected(item),
    onKeyDown: (e: KeyboardEvent) => onPlacedKey(item, e),
  });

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
  const chosen: Spot | undefined = selected
    ? page[selected.kind][selected.index]
    : undefined;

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

          {/* Snowflakes go on first, so stickers can overlap them. */}
          {page.snowflakes.map((snowflake, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.placed} ${styles.flake} ${styles.movable} ${isSelected("snowflakes", i) ? styles.selected : ""}`}
              style={stickerPosition(snowflake)}
              aria-label="Snowflake. Drag or use the arrow keys to move it. Press Delete to take it off."
              {...handles({ kind: "snowflakes", index: i })}
            >
              <SnowflakeArt cuts={snowflake.cuts} />
            </button>
          ))}
          {page.stickers.map(
            (sticker, i) =>
              isStickerId(sticker.id) && (
                <button
                  key={i}
                  type="button"
                  className={`${styles.placed} ${styles.movable} ${isSelected("stickers", i) ? styles.selected : ""}`}
                  style={stickerPosition(sticker)}
                  aria-label={`${getSticker(sticker.id).name} sticker. Drag or use the arrow keys to move it. Press Delete to take it off.`}
                  {...handles({ kind: "stickers", index: i })}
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
              aria-label={
                selected?.kind === "snowflakes"
                  ? "Take this snowflake off"
                  : "Take this sticker off"
              }
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => remove(selected!)}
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

            <section className={styles.tray}>
              <div
                className={styles.tabs}
                role="tablist"
                aria-label="Things to stick on your page"
              >
                {(["stickers", "snowflakes"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    role="tab"
                    id={`guestbook-tab-${kind}`}
                    aria-selected={tab === kind}
                    aria-controls="guestbook-tray"
                    onClick={() => setTab(kind)}
                  >
                    {kind === "stickers" ? "Stickers" : "Snowflakes"}
                  </button>
                ))}
              </div>
              <div
                id="guestbook-tray"
                role="tabpanel"
                aria-labelledby={`guestbook-tab-${tab}`}
              >
                {tab === "stickers" ? (
                  tray.length > 0 ? (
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
                  ) : (
                    <p>No stickers yet</p>
                  )
                ) : mySnowflakes.length > 0 ? (
                  <ul>
                    {mySnowflakes.map((snowflake, i) => (
                      <li key={snowflake.id}>
                        <button
                          type="button"
                          className={styles.flakeChip}
                          onClick={() => addSnowflake(snowflake.cuts)}
                          disabled={snowflakesFull}
                          aria-label={`Add snowflake ${i + 1} of ${mySnowflakes.length}`}
                        >
                          <SnowflakeArt cuts={snowflake.cuts} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    No snowflakes yet. Cut one on the Snowflakes page and save
                    it, and it will show up here
                  </p>
                )}
              </div>
            </section>
          </div>,
          toolsSlot,
        )}
    </>
  );
}
