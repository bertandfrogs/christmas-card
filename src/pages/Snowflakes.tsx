import { Fragment, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  linePath,
  makeCut,
  slicesThrough,
  WEDGE_PATH,
  type Cut,
  type Point,
} from "../snowflakes/geometry";
import {
  FoldedPaper,
  OpenPaper,
  Scissors,
  Scrap,
  UnfoldingPaper,
} from "../snowflakes/Paper";
import { saveSnowflake, useSavedSnowflakes } from "../snowflakes/gallery";
import SnowflakeGallery from "../snowflakes/SnowflakeGallery";
import styles from "../snowflakes/Snowflakes.module.css";
import Sticker from "../stickers/Sticker";

type Mode = "freehand" | "points";
type Phase = "cutting" | "unfolding" | "open";

/** The folded paper leans by half its width, so that it stands upright on its tip. */
const TILT = -15;
/** Freehand points closer together than this are skipped. */
const MIN_STEP = 1;
/** How near the first point a tap has to be to close the shape. */
const CLOSE_ENOUGH = { mouse: 4, touch: 7 };

const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cut holes in a folded paper, then unfold it into a snowflake. */
export default function Snowflakes() {
  const [mode, setMode] = useState<Mode>("freehand");
  const [phase, setPhase] = useState<Phase>("cutting");
  const [cuts, setCuts] = useState<Cut[]>([]);
  // The line being drawn, or the corners placed so far.
  const [line, setLine] = useState<Point[]>([]);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [scraps, setScraps] = useState<{ cut: Cut; earlier: Cut[] }[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  // Asking whether to start over: the question is in the hint line, the answers replace the buttons.
  const [confirming, setConfirming] = useState(false);
  // The last snowflake sent to the gallery, so that the same one is not saved twice.
  const [lastSaved, setLastSaved] = useState<{
    id: number;
    cuts: Cut[];
  } | null>(null);
  const gallery = useSavedSnowflakes();
  const saved =
    lastSaved?.cuts === cuts && gallery.some(({ id }) => id === lastSaved.id);

  const paperRef = useRef<SVGGElement>(null);
  const drawing = useRef<{ pointerId: number; line: Point[] } | null>(null);
  const nextId = useRef(1);

  /** Clears what the hint line says, which also takes back an unanswered question. */
  const clearHint = () => {
    setMessage(null);
    setConfirming(false);
  };

  const stillness = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dropLine = () => {
    drawing.current = null;
    setLine([]);
    setPointer(null);
  };

  const snip = (points: Point[]) => {
    dropLine();
    const cut = makeCut(points, mode === "freehand", cuts, nextId.current++);
    if (!cut) {
      return;
    }
    clearHint();
    if (!stillness())
      setScraps((current) => [...current, { cut, earlier: cuts }]);
    setCuts([...cuts, cut]);
  };

  const undo = () => {
    clearHint();
    if (line.length > 0) setLine(mode === "points" ? line.slice(0, -1) : []);
    else setCuts(cuts.slice(0, -1));
  };

  const startOver = () => {
    dropLine();
    clearHint();
    setScraps([]);
    setCuts([]);
    setPhase("cutting");
  };

  /** Asks first, unless there are no cuts to lose. */
  const askToStartOver = () => {
    if (cuts.length === 0) startOver();
    else setConfirming(true);
  };

  const unfold = () => {
    dropLine();
    clearHint();
    setScraps([]);
    setPhase(stillness() ? "open" : "unfolding");
  };

  const save = () => {
    const id = saveSnowflake(cuts);
    if (id === null) {
      setMessage("The snowflake couldn't be saved in this browser.");
      return;
    }
    setLastSaved({ id, cuts });
    setMessage("Saved to your snowflakes!");
  };

  const canSnip = line.length >= 3 || slicesThrough(line);

  useEffect(() => {
    if (phase !== "cutting" && !confirming) return;
    const onKey = (e: KeyboardEvent) => {
      // Dialogs (guestbook, sticker book) and buttons keep their own keys.
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape" && confirming) setConfirming(false);
      else if (phase !== "cutting") return;
      else if (e.key === "Escape") dropLine();
      else if (
        e.key === "Enter" &&
        mode === "points" &&
        canSnip &&
        !(e.target as Element).closest("button, a")
      )
        snip(line);
      else if (
        e.key.toLowerCase() === "z" &&
        (e.metaKey || e.ctrlKey) &&
        !e.shiftKey &&
        !drawing.current
      ) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toPaper = (e: PointerEvent): Point => {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      paperRef.current!.getScreenCTM()!.inverse(),
    );
    return [x, y];
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (phase !== "cutting" || !e.isPrimary || drawing.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const point = toPaper(e);
    clearHint();
    if (mode === "freehand") {
      e.currentTarget.setPointerCapture(e.pointerId);
      drawing.current = { pointerId: e.pointerId, line: [point] };
      setLine([point]);
      return;
    }
    const near =
      e.pointerType === "mouse" ? CLOSE_ENOUGH.mouse : CLOSE_ENOUGH.touch;
    if (line.length >= 3 && gap(point, line[0]) < near) {
      // Ending on the first corner makes it a loop, wherever that corner is.
      snip([...line, line[0]]);
    } else if (
      line.length === 0 ||
      gap(point, line[line.length - 1]) >= MIN_STEP
    ) {
      setLine([...line, point]);
      setPointer(null);
    }
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (phase !== "cutting") return;
    if (mode === "points") {
      if (e.pointerType === "mouse" && line.length > 0) setPointer(toPaper(e));
      return;
    }
    const state = drawing.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const point = toPaper(e);
    if (gap(point, state.line[state.line.length - 1]) < MIN_STEP) return;
    state.line = [...state.line, point];
    setLine(state.line);
  };

  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    const state = drawing.current;
    if (!state || state.pointerId !== e.pointerId) return;
    // A tap is not a cut.
    if (state.line.length < 2) dropLine();
    else snip(state.line);
  };

  const shown = pointer && mode === "points" ? [...line, pointer] : line;
  const tip = shown[shown.length - 1];
  // Looks a few points back, so the scissors turn smoothly along a freehand line.
  const behind =
    shown[Math.max(0, shown.length - (mode === "freehand" ? 5 : 2))];

  const status = confirming
    ? "Are you sure you want to start over?"
    : (message ??
      (phase === "open"
        ? "Ta-da!"
        : phase === "unfolding"
          ? "Unfolding..."
          : ""));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Cut a paper snowflake :)</h1>
      </header>

      {phase === "cutting" && (
        <fieldset className={styles.modes}>
          <legend>How to cut</legend>
          {(["freehand", "points"] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="cut-mode"
                checked={mode === value}
                onChange={() => {
                  dropLine();
                  clearHint();
                  setMode(value);
                }}
              />
              {value === "freehand" ? "Freehand" : "Polygon"}
            </label>
          ))}
        </fieldset>
      )}

      <div className={styles.workspace}>
        <svg
          className={`${styles.stage} ${phase === "cutting" ? styles.cutting : ""}`}
          // The unfolding animation starts from exactly where the folded paper sits in this view.
          viewBox={
            phase === "cutting" ? "-62 -112 124 124" : "-110 -110 220 220"
          }
          role="img"
          aria-label={
            phase === "cutting"
              ? `Folded paper with ${cuts.length} ${cuts.length === 1 ? "cut" : "cuts"}`
              : "Your paper snowflake"
          }
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => drawing.current && dropLine()}
          onPointerLeave={() => setPointer(null)}
        >
          {phase === "cutting" && (
            <>
              <g ref={paperRef} transform={`rotate(${TILT})`}>
                <path className={styles.ghost} d={WEDGE_PATH} />
                <g className={styles.paper}>
                  <FoldedPaper cuts={cuts} />
                </g>
              </g>
              {scraps.map(({ cut, earlier }) => (
                <Scrap
                  key={cut.id}
                  cut={cut}
                  earlier={earlier}
                  tilt={TILT}
                  onGone={() =>
                    setScraps((current) =>
                      current.filter((scrap) => scrap.cut !== cut),
                    )
                  }
                />
              ))}
              {tip && (
                <g className={styles.guide} transform={`rotate(${TILT})`}>
                  <path
                    className={styles.line}
                    d={linePath(shown, mode === "freehand")}
                  />
                  {mode === "points" &&
                    line.map(([x, y], i) => (
                      <circle
                        key={i}
                        className={styles.corner}
                        cx={x}
                        cy={y}
                        r={i === 0 ? 2.4 : 1.2}
                      />
                    ))}
                  {shown.length > 1 && (
                    <Scissors
                      x={tip[0]}
                      y={tip[1]}
                      angle={
                        (Math.atan2(tip[1] - behind[1], tip[0] - behind[0]) *
                          180) /
                        Math.PI
                      }
                    />
                  )}
                </g>
              )}
            </>
          )}
          {phase === "unfolding" && (
            <g className={styles.paper}>
              <UnfoldingPaper cuts={cuts} onOpen={() => setPhase("open")} />
            </g>
          )}
          {phase === "open" && (
            <g className={styles.paper}>
              <OpenPaper cuts={cuts} />
            </g>
          )}
        </svg>
        {previewing && phase === "cutting" && (
          <svg
            className={styles.preview}
            viewBox="-110 -110 220 220"
            role="img"
            aria-label="Preview of the unfolded snowflake"
          >
            <g className={styles.paper}>
              <OpenPaper cuts={cuts} />
            </g>
          </svg>
        )}
        {/* The reward for a first snowflake. It turns up with each one until it is peeled off. */}
        {phase === "open" && (
          <Sticker
            id="snowflake"
            size={84}
            tilt={12}
            className={styles.reward}
          />
        )}
      </div>

      <p className={styles.status} role="status">
        {status}
      </p>

      <div className={styles.buttons}>
        {confirming ? (
          // The key makes these new buttons, not the old ones relabeled, so Cancel takes the focus.
          <Fragment key="confirm">
            <button type="button" autoFocus onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={styles.primary}
              onClick={startOver}
            >
              Yes, start over
            </button>
          </Fragment>
        ) : phase === "cutting" ? (
          <>
            {mode === "points" && (
              <button
                type="button"
                onClick={() => snip(line)}
                disabled={!canSnip}
              >
                Snip
              </button>
            )}
            <button
              type="button"
              onClick={undo}
              disabled={cuts.length === 0 && line.length === 0}
            >
              Undo
            </button>
            <button
              type="button"
              onClick={askToStartOver}
              disabled={cuts.length === 0 && line.length === 0}
            >
              Start over
            </button>
            <button type="button" onClick={() => setPreviewing(!previewing)}>
              {previewing ? "Hide preview" : "Show preview"}
            </button>
            <button
              type="button"
              className={styles.primary}
              onClick={unfold}
              disabled={cuts.length === 0}
            >
              Unfold
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                clearHint();
                setPhase("cutting");
              }}
              disabled={phase === "unfolding"}
            >
              Keep cutting
            </button>
            <button
              type="button"
              onClick={askToStartOver}
              disabled={phase === "unfolding"}
            >
              New paper
            </button>
            <button
              type="button"
              className={styles.primary}
              disabled={phase === "unfolding" || saved}
              onClick={save}
            >
              {saved ? "Saved" : "Save to Gallery"}
            </button>
          </>
        )}
      </div>

      <SnowflakeGallery />

      <div className={styles.inspiration}>
        <p>
          Inspired by the paper snowflake game I spent many hours playing in
          elementary school, and also my love for paper snowflakes.
        </p>
        <h4>Design inspiration: </h4>
        <ul>
          <li>
            <a target="blank" href="https://supersnowflakemaker.com/">
              Super Snowflake Maker
            </a>
          </li>
          <li>
            <a
              target="blank"
              href="https://dangries.com/rectangleworld/PaperSnowflake/"
            >
              Dan Gries' Paper Snowflake Maker
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
