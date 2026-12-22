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
import { raised, stickerPosition, type Kind, type Placed } from "./place";
import SignaturePad from "./SignaturePad";
import SnowflakeArt from "./SnowflakeArt";

type Spot = { x: number; y: number; tilt: number; scale?: number };
type Point = { x: number; y: number };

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
const clampScale = (scale: number) =>
  Math.round(Math.min(LIMITS.scale.max, Math.max(LIMITS.scale.min, scale)) * 100) / 100;
/** Any angle, brought into the range from -180 to 180 degrees. */
const wrapTilt = (degrees: number) => Math.round(((((degrees + 180) % 360) + 360) % 360) - 180);
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const angle = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
/** Half the width of a sticker or snowflake at its usual size, in page units across (see .placed and .flake). */
const HALF: Record<Kind, number> = { stickers: 100, snowflakes: 150 };
/** The page is 4 wide to 5 tall, so one unit down is this many units across on screen. */
const TALL = 1.25;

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
  // A grab handle being dragged with the mouse: it resizes or turns the sticker about its center.
  const handle = useRef<{
    mode: "size" | "turn";
    pointerId: number;
    center: Point;
    from: Point;
    spot: Spot;
  } | null>(null);
  // Fingers on the page, and the two-finger pinch that resizes, turns and moves the chosen sticker.
  const fingers = useRef(new Map<number, Point>());
  const pinch = useRef<{ ids: [number, number]; from: [Point, Point]; spot: Spot } | null>(null);
  // A finger that came down on the bare page. If it lifts without moving, it was a tap, and lets go of the sticker.
  const tap = useRef<(Point & { pointerId: number }) | null>(null);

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

  // Something new goes on top of everything already there.
  const addSticker = (id: StickerId) => {
    if (stickersFull) return;
    const sticker: PlacedSticker = { id, ...somewhere() };
    const added: Placed = { kind: "stickers", index: page.stickers.length };
    setSelected(added);
    change(raised({ ...page, stickers: [...page.stickers, sticker] }, added));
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
    const added: Placed = { kind: "snowflakes", index: page.snowflakes.length };
    setSelected(added);
    change(raised({ ...page, snowflakes: [...page.snowflakes, snowflake] }, added));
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
    // Picking it up brings it to the front, over anything it is dragged across.
    change(raised(page, item));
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
    } else if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      moveTo(item, { scale: clampScale((spot.scale ?? 1) + (e.key === "-" ? -0.1 : 0.1)) });
    } else if (e.key === "[" || e.key === "]") {
      e.preventDefault();
      moveTo(item, { tilt: wrapTilt(spot.tilt + (e.key === "[" ? -5 : 5)) });
    }
  };

  /** Where a spot on the page is on the screen. */
  const toScreen = (spot: Point): Point => {
    const rect = sheetRef.current!.getBoundingClientRect();
    return {
      x: rect.left + (spot.x / PAGE_UNITS) * rect.width,
      y: rect.top + (spot.y / PAGE_UNITS) * rect.height,
    };
  };

  const startHandle = (mode: "size" | "turn", e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!selected || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const spot = page[selected.kind][selected.index];
    handle.current = {
      mode,
      pointerId: e.pointerId,
      center: toScreen(spot),
      from: { x: e.clientX, y: e.clientY },
      spot,
    };
  };

  const moveHandle = (e: PointerEvent) => {
    const state = handle.current;
    if (!state || !selected || state.pointerId !== e.pointerId) return;
    const now = { x: e.clientX, y: e.clientY };
    if (state.mode === "size") {
      // As far again from the center as the handle is dragged.
      const grown = distance(state.center, now) / Math.max(1, distance(state.center, state.from));
      moveTo(selected, { scale: clampScale((state.spot.scale ?? 1) * grown) });
    } else {
      const turned = angle(state.center, now) - angle(state.center, state.from);
      moveTo(selected, { tilt: wrapTilt(state.spot.tilt + turned) });
    }
  };

  const endHandle = (e: PointerEvent) => {
    if (handle.current?.pointerId === e.pointerId) handle.current = null;
  };

  const handleProps = (mode: "size" | "turn") => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => startHandle(mode, e),
    onPointerMove: moveHandle,
    onPointerUp: endHandle,
    onPointerCancel: endHandle,
    // The keyboard has its own keys for this, on the sticker itself.
    tabIndex: -1,
  });

  /**
   * Where a corner of the chosen sticker is on the page, for a button to sit on.
   * `across` and `down` are -1 or 1. Pulled in where the corner would fall off the page.
   */
  const corner = (item: Placed, across: number, down: number) => {
    const spot: Spot = page[item.kind][item.index];
    const half = HALF[item.kind] * (spot.scale ?? 1);
    const turn = (spot.tilt * Math.PI) / 180;
    const x = spot.x + across * half * Math.cos(turn) - down * half * Math.sin(turn);
    const y = spot.y + (across * half * Math.sin(turn) + down * half * Math.cos(turn)) / TALL;
    return {
      left: `${Math.min(95, Math.max(5, (x / PAGE_UNITS) * 100))}%`,
      top: `${Math.min(96, Math.max(4, (y / PAGE_UNITS) * 100))}%`,
    };
  };

  // ---- Fingers. One drags a sticker (above). Two anywhere on the page pinch the chosen one. ----

  const onFingerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size !== 2 || pinch.current || !selected) return;
    // The second finger is for the pinch, whatever it landed on.
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = null;
    tap.current = null;
    const ids = [...fingers.current.keys()] as [number, number];
    pinch.current = {
      ids,
      from: [fingers.current.get(ids[0])!, fingers.current.get(ids[1])!],
      spot: page[selected.kind][selected.index],
    };
  };

  const onFingerMove = (e: PointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const state = pinch.current;
    if (!state || !selected || !state.ids.includes(e.pointerId)) return;
    e.stopPropagation();
    const [a, b] = state.from;
    const c = fingers.current.get(state.ids[0])!;
    const d = fingers.current.get(state.ids[1])!;
    const rect = sheetRef.current!.getBoundingClientRect();
    // The sticker also follows the point halfway between the two fingers.
    const slide = { x: (c.x + d.x - a.x - b.x) / 2, y: (c.y + d.y - a.y - b.y) / 2 };
    moveTo(selected, {
      scale: clampScale(((state.spot.scale ?? 1) * distance(c, d)) / Math.max(1, distance(a, b))),
      tilt: wrapTilt(state.spot.tilt + angle(c, d) - angle(a, b)),
      x: clamp(state.spot.x + (slide.x / rect.width) * PAGE_UNITS, EDGE.x),
      y: clamp(state.spot.y + (slide.y / rect.height) * PAGE_UNITS, EDGE.y),
    });
  };

  const onFingerUp = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId);
    if (pinch.current?.ids.includes(e.pointerId)) pinch.current = null;
  };

  // The bare page: a mouse press lets go of the chosen sticker at once. A finger does so only if it taps,
  // because it may be the first finger of a pinch.
  const onSheetDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") tap.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY };
    else setSelected(null);
  };

  const onSheetUp = (e: PointerEvent) => {
    const start = tap.current;
    if (!start || start.pointerId !== e.pointerId) return;
    tap.current = null;
    if (distance(start, { x: e.clientX, y: e.clientY }) < 10) setSelected(null);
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
          className={`${styles.sheet} ${styles.editing} ${selected ? styles.pinchable : ""}`}
          onPointerDownCapture={onFingerDown}
          onPointerMoveCapture={onFingerMove}
          onPointerUpCapture={onFingerUp}
          onPointerCancelCapture={onFingerUp}
          onPointerDown={onSheetDown}
          onPointerUp={onSheetUp}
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

          {/* What covers what is set by each one's layer, not by the order here. */}
          {page.snowflakes.map((snowflake, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.placed} ${styles.flake} ${styles.movable} ${isSelected("snowflakes", i) ? styles.selected : ""}`}
              style={stickerPosition("snowflakes", i, snowflake)}
              aria-label="Snowflake. Drag or use the arrow keys to move it. Plus and minus resize it, the square brackets turn it. Press Delete to take it off."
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
                  style={stickerPosition("stickers", i, sticker)}
                  aria-label={`${getSticker(sticker.id).name} sticker. Drag or use the arrow keys to move it. Plus and minus resize it, the square brackets turn it. Press Delete to take it off.`}
                  {...handles({ kind: "stickers", index: i })}
                >
                  <StickerArt id={sticker.id} />
                </button>
              ),
          )}
          {selected && chosen && (
            <>
              <button
                type="button"
                className={styles.remove}
                // On the sticker's top right corner.
                style={corner(selected, 1, -1)}
                aria-label={
                  selected.kind === "snowflakes"
                    ? "Take this snowflake off"
                    : "Take this sticker off"
                }
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => remove(selected)}
              >
                ×
              </button>
              {/* Grab handles, for a mouse. Fingers pinch instead. */}
              <button
                type="button"
                className={`${styles.remove} ${styles.handle} ${styles.turn}`}
                style={corner(selected, -1, 1)}
                aria-label="Drag to turn"
                {...handleProps("turn")}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 12a7 7 0 1 1-2.6-5.4M19 4v4.5h-4.5" />
                </svg>
              </button>
              <button
                type="button"
                className={`${styles.remove} ${styles.handle} ${styles.size}`}
                style={corner(selected, 1, 1)}
                aria-label="Drag to resize"
                {...handleProps("size")}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 7l10 10M7 12V7h5M17 12v5h-5" />
                </svg>
              </button>
            </>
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
