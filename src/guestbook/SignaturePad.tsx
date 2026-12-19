import { useRef, useState, type PointerEvent } from "react";
import { LIMITS, SIGNATURE_BOX, type Stroke } from "../../shared/guestbook";
import { INK_STYLE, INK_VIEWBOX, inkPath } from "./Ink";
import styles from "./Guestbook.module.css";

type Props = {
  value: Stroke[];
  onChange: (strokes: Stroke[]) => void;
};

/** Closer points than this (in signature box units) are skipped, to keep drawings small. */
const MIN_STEP = 5;

const countPoints = (strokes: readonly Stroke[]) => strokes.reduce((n, s) => n + s.length / 2, 0);

/** A box to sign or doodle in with a finger, mouse or pen. */
export default function SignaturePad({ value, onChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  // The stroke being drawn. It joins `value` when the pen lifts.
  const [current, setCurrent] = useState<Stroke | null>(null);
  const drawing = useRef<{ pointerId: number; stroke: Stroke; room: number } | null>(null);

  const full = value.length >= LIMITS.strokes || countPoints(value) >= LIMITS.points;

  const toBox = (e: PointerEvent): [number, number] => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SIGNATURE_BOX.width;
    const y = ((e.clientY - rect.top) / rect.height) * SIGNATURE_BOX.height;
    return [
      Math.round(Math.min(SIGNATURE_BOX.width, Math.max(0, x))),
      Math.round(Math.min(SIGNATURE_BOX.height, Math.max(0, y))),
    ];
  };

  const start = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current || full || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke = toBox(e);
    drawing.current = { pointerId: e.pointerId, stroke, room: LIMITS.points - countPoints(value) - 1 };
    setCurrent(stroke);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const state = drawing.current;
    if (!state || state.pointerId !== e.pointerId || state.room <= 0) return;
    const [x, y] = toBox(e);
    const { stroke } = state;
    if (Math.hypot(x - stroke[stroke.length - 2], y - stroke[stroke.length - 1]) < MIN_STEP) return;
    state.stroke = [...stroke, x, y];
    state.room -= 1;
    setCurrent(state.stroke);
  };

  const end = (e: PointerEvent<SVGSVGElement>) => {
    const state = drawing.current;
    if (!state || state.pointerId !== e.pointerId) return;
    drawing.current = null;
    setCurrent(null);
    onChange([...value, state.stroke]);
  };

  const strokes = current ? [...value, current] : value;
  const empty = strokes.length === 0;

  return (
    <div className={styles.pad}>
      <svg
        ref={svgRef}
        className={styles.padSurface}
        viewBox={INK_VIEWBOX}
        role="img"
        aria-label={empty ? "Signature box, empty. Draw here with your finger or mouse." : "Your signature or doodle"}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <path d={inkPath(strokes)} {...INK_STYLE} />
      </svg>
      {empty && <span className={styles.padLabel}>Sign or doodle here</span>}
      {!empty && (
        <button type="button" className={styles.padClear} onClick={() => onChange([])}>
          Clear
        </button>
      )}
      {full && (
        <span className={styles.padFull} role="status">
          The box is full
        </span>
      )}
    </div>
  );
}
