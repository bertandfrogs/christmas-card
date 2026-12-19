import { SIGNATURE_BOX, type Stroke } from "../../shared/guestbook";

/** Turns pen strokes into one SVG path. A single point becomes a dot. */
export function inkPath(strokes: readonly Stroke[]): string {
  let d = "";
  for (const stroke of strokes) {
    if (stroke.length < 2) continue;
    d += `M${stroke[0]} ${stroke[1]}`;
    if (stroke.length === 2) d += `L${stroke[0]} ${stroke[1]}`;
    for (let i = 2; i < stroke.length; i += 2) d += `L${stroke[i]} ${stroke[i + 1]}`;
  }
  return d;
}

export const INK_VIEWBOX = `0 0 ${SIGNATURE_BOX.width} ${SIGNATURE_BOX.height}`;

export const INK_STYLE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
