/**
 * The folded paper is one twelfth of a circle: its tip is at 0,0 and it runs from
 * 12 o'clock to 30 degrees clockwise. Unfolding mirrors every other panel, like real folded paper.
 */
export type Point = readonly [x: number, y: number];

export type Cut = {
  id: number;
  /** The closed outline of the hole, used to work out what paper it takes away. */
  outline: Point[];
  /** The same outline as an SVG path, smoothed if it was drawn freehand. */
  d: string;
};

export const RADIUS = 100;
const FOLD = Math.PI / 6;

const polar = (r: number, angle: number): Point => [
  r * Math.sin(angle),
  -r * Math.cos(angle),
];
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const list = (points: readonly Point[]) =>
  points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");

const CORNER = polar(RADIUS, FOLD);
export const WEDGE_PATH = `M0 0V${-RADIUS}A${RADIUS} ${RADIUS} 0 0 1 ${list([CORNER])}Z`;

/** The wedge a hair wider than its folds, so holes that cross a fold meet without a seam. */
export const WEDGE_CLIP_PATH = (() => {
  const spare = 0.3;
  const back = spare / Math.sin(FOLD / 2);
  const tip = polar(-back, FOLD / 2);
  const far = RADIUS * 1.5;
  return `M${list([tip, [tip[0], -far], polar(far, FOLD / 2), [tip[0] + far * Math.sin(FOLD), tip[1] - far * Math.cos(FOLD)]])}Z`;
})();

function onPaper([x, y]: Point) {
  const angle = Math.atan2(x, -y);
  return Math.hypot(x, y) <= RADIUS && angle >= 0 && angle <= FOLD;
}

/** Whether a point is inside an outline, by the same (nonzero) rule SVG fills with. */
function inside([x, y]: Point, outline: readonly Point[]) {
  let winding = 0;
  for (let i = 0; i < outline.length; i++) {
    const [ax, ay] = outline[i];
    const [bx, by] = outline[(i + 1) % outline.length];
    const side = (bx - ax) * (y - ay) - (x - ax) * (by - ay);
    if (ay <= y && by > y && side > 0) winding++;
    else if (ay > y && by <= y && side < 0) winding--;
  }
  return winding !== 0;
}

/** Evenly spaced specks of paper. Counting them measures how much a cut removes. */
const SPECKS: Point[] = [];
for (let x = 0.35; x < RADIUS / 2; x += 0.7)
  for (let y = -0.35; y > -RADIUS; y -= 0.7)
    if (onPaper([x, y])) SPECKS.push([x, y]);

const MIDDLE = polar(60, FOLD / 2);

/** A way round the outside of the paper from one point off its edge to another. */
function wayRound(from: Point, to: Point, direction: 1 | -1): Point[] {
  const angleOf = (p: Point) => Math.atan2(p[1] - MIDDLE[1], p[0] - MIDDLE[0]);
  const turn = Math.PI * 2;
  const start = angleOf(from);
  const sweep = ((((angleOf(to) - start) * direction) % turn) + turn) % turn;
  const steps = Math.max(1, Math.ceil(sweep / 0.2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = start + (direction * sweep * i) / steps;
    return [
      MIDDLE[0] + 90 * Math.cos(angle),
      MIDDLE[1] + 90 * Math.sin(angle),
    ] as const;
  });
}

/** A drawn line as an open path. Freehand lines are rounded off, straight cuts keep their corners. */
export function linePath(points: readonly Point[], smooth: boolean) {
  if (points.length === 0) return "";
  if (!smooth || points.length < 3) return `M${list(points)}`;
  let d = `M${list([points[0]])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${list([[x, y]])} ${list([[(x + nx) / 2, (y + ny) / 2]])}`;
  }
  return `${d}L${list([points[points.length - 1]])}`;
}

/** Whether a line both starts and ends off the paper, so it slices right through. */
export const slicesThrough = (points: readonly Point[]) =>
  points.length >= 2 &&
  !onPaper(points[0]) &&
  !onPaper(points[points.length - 1]);

/**
 * Turns a drawn line into a hole, or null if it takes no paper away.
 * A loop is closed with a straight line. A slice through the paper drops the smaller side.
 */
export function makeCut(
  line: readonly Point[],
  smooth: boolean,
  earlier: readonly Cut[],
  id: number,
): Cut | null {
  if (line.length < 2) return null;
  const first = line[0];
  const last = line[line.length - 1];
  const closings: Point[][] =
    slicesThrough(line) && distance(first, last) > 6
      ? [wayRound(last, first, 1), wayRound(last, first, -1)]
      : [[]];

  const paper = SPECKS.filter(
    (speck) => !earlier.some((cut) => inside(speck, cut.outline)),
  );
  const [best] = closings
    .map((closing) => {
      const outline = [...line, ...closing];
      return {
        closing,
        outline,
        removed: paper.filter((speck) => inside(speck, outline)).length,
      };
    })
    .sort((a, b) => a.removed - b.removed);

  if (best.removed === 0) return null;
  const rest = best.closing.length > 0 ? `L${list(best.closing)}` : "";
  return { id, outline: best.outline, d: `${linePath(line, smooth)}${rest}Z` };
}

/** Where a scrap turns as it falls: the middle of the paper specks inside the hole. */
export function scrapCenter(cut: Cut): Point {
  const specks = SPECKS.filter((speck) => inside(speck, cut.outline));
  if (specks.length === 0) return MIDDLE;
  const sum = specks.reduce(([sx, sy], [x, y]) => [sx + x, sy + y] as const, [
    0, 0,
  ] as Point);
  return [sum[0] / specks.length, sum[1] / specks.length];
}
