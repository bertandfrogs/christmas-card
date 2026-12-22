import { LIMITS } from "../../shared/guestbook";

type P = [x: number, y: number];

const num = (n: number) => String(Math.round(n * 10) / 10);
const pt = ([x, y]: P) => `${num(x)} ${num(y)}`;

/**
 * One hole, rewritten smaller. A freehand hole is a smooth line through many points a hair apart;
 * this keeps one point in every `step`, and writes every number to one decimal place.
 * Straight-edged parts keep all their corners.
 */
function compactCut(d: string, step: number): string {
  // The path is a move, then curves (Q: a drawn point, then a point halfway to the next) and lines.
  const commands = [...d.matchAll(/([MLQ])([^MLQZ]*)/g)].map(([, letter, rest]) => {
    const n = rest.trim().split(/[\s,]+/).map(Number);
    const points: P[] = [];
    for (let i = 0; i + 1 < n.length; i += 2) points.push([n[i], n[i + 1]]);
    return { letter, points };
  });
  if (commands.length === 0 || commands[0].letter !== "M") return d;

  // The freehand part: the start, each curve's drawn point, and the line that ends it.
  const curves = commands.findIndex((c, i) => i > 0 && c.letter !== "Q") - 1;
  let out: string;
  let next: number;
  if (curves >= 1) {
    const drawn: P[] = [commands[0].points[0], ...commands.slice(1, curves + 1).map((c) => c.points[0])];
    const end = commands[curves + 1].points[0];
    const kept = drawn.filter((_, i) => i % step === 0);
    kept.push(end);
    out = `M${pt(kept[0])}`;
    for (let i = 1; i < kept.length - 1; i++) {
      const [x, y] = kept[i];
      const [nx, ny] = kept[i + 1];
      out += `Q${pt([x, y])} ${pt([(x + nx) / 2, (y + ny) / 2])}`;
    }
    out += `L${pt(end)}`;
    next = curves + 2;
  } else {
    out = `M${pt(commands[0].points[0])}`;
    next = 1;
  }
  for (const { points } of commands.slice(next)) for (const point of points) out += `L${pt(point)}`;
  return `${out}Z`;
}

/**
 * A snowflake's holes, made small enough to keep in the guestbook.
 * It starts by dropping little, and drops more only if the snowflake is still too big.
 * Returns null for one so intricate that it cannot be made to fit.
 */
export function compactCuts(cuts: readonly string[]): string[] | null {
  if (cuts.length > LIMITS.snowflakeCuts) return null;
  for (const step of [2, 3, 4, 6, 8, 12]) {
    const small = cuts.map((d) => compactCut(d, step));
    if (small.join("").length <= LIMITS.snowflakePath) return small;
  }
  return null;
}
