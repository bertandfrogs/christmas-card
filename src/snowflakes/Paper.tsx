import { useId, type CSSProperties } from "react";
import scissors from "../assets/snowflakeMaker/scissors.svg";
import {
  RADIUS,
  scrapCenter,
  WEDGE_CLIP_PATH,
  WEDGE_PATH,
  type Cut,
} from "./geometry";
import styles from "./Snowflakes.module.css";

const PAPER = "#fdfeff";
const PAPER_SHADED = "#e6eff5";
const AREA = {
  maskUnits: "userSpaceOnUse",
  x: -150,
  y: -150,
  width: 300,
  height: 300,
} as const;

/** The paper's twelve panels in order round the circle. Every other one is a mirror image. */
const PANELS = Array.from({ length: 12 }, (_, i) => ({
  mirrored: i % 2 === 1,
  open: Math.ceil(i / 2) * 60,
}));

/** All it takes to draw a cut. */
type Hole = Pick<Cut, "id" | "d">;

const Holes = ({ cuts }: { cuts: readonly Hole[] }) =>
  cuts.map((cut) => <path key={cut.id} d={cut.d} />);

/**
 * The folded paper, with the holes cut so far.
 * Each set of cuts gets a mask of its own, named after its latest cut. Some browsers keep showing
 * the old holes when only the contents of a mask change, for example after an undo.
 */
export function FoldedPaper({ cuts }: { cuts: readonly Cut[] }) {
  const maskId = `flake-folded-${cuts.at(-1)?.id ?? "uncut"}`;
  return (
    <g key={maskId}>
      <mask id={maskId} {...AREA}>
        <rect x={-150} y={-150} width={300} height={300} fill="#fff" />
        <Holes cuts={cuts} />
      </mask>
      <path d={WEDGE_PATH} fill={PAPER} mask={`url(#${maskId})`} />
    </g>
  );
}

/** The paper fanning open, one panel after another. */
export function UnfoldingPaper({
  cuts,
  onOpen,
}: {
  cuts: readonly Cut[];
  onOpen: () => void;
}) {
  return (
    <g
      className={styles.unfolding}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) onOpen();
      }}
    >
      <mask id="flake-panel" {...AREA}>
        <rect x={-150} y={-150} width={300} height={300} fill="#fff" />
        <Holes cuts={cuts} />
      </mask>
      {PANELS.map(({ mirrored, open }, i) => (
        <g
          key={i}
          className={styles.panel}
          style={
            {
              "--open": `${open}deg`,
              "--flip": mirrored ? -1 : 1,
            } as CSSProperties
          }
        >
          <path
            d={WEDGE_PATH}
            fill={mirrored ? PAPER_SHADED : PAPER}
            mask="url(#flake-panel)"
          />
        </g>
      ))}
    </g>
  );
}

/**
 * The finished snowflake: one whole circle, so there are no seams between the panels.
 * Its parts are named after itself, because the gallery shows many snowflakes at once.
 */
export function OpenPaper({ cuts }: { cuts: readonly Hole[] }) {
  const name = `flake-${useId()}`;
  return (
    <>
      <defs>
        <clipPath id={`${name}-wedge`}>
          <path d={WEDGE_CLIP_PATH} />
        </clipPath>
        <g id={`${name}-cuts`} clipPath={`url(#${name}-wedge)`}>
          <Holes cuts={cuts} />
        </g>
        <mask id={`${name}-open`} {...AREA}>
          <circle r={RADIUS} fill="#fff" />
          {PANELS.map(({ mirrored, open }, i) => (
            <use
              key={i}
              href={`#${name}-cuts`}
              transform={`rotate(${open})${mirrored ? " scale(-1 1)" : ""}`}
            />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${name}-open)`}>
        <circle r={RADIUS} fill={PAPER} />
        {PANELS.filter((panel) => panel.mirrored).map(({ open }) => (
          <path
            key={open}
            d={WEDGE_PATH}
            fill={PAPER_SHADED}
            transform={`rotate(${open}) scale(-1 1)`}
          />
        ))}
      </g>
    </>
  );
}

type ScrapProps = {
  cut: Cut;
  earlier: readonly Cut[];
  tilt: number;
  onGone: () => void;
};

/** The piece of paper a cut frees, tumbling away. Holes that were already in it stay holes. */
export function Scrap({ cut, earlier, tilt, onGone }: ScrapProps) {
  const [x, y] = scrapCenter(cut);
  return (
    // The tilt is undone around the falling part, so that "down" is down on the screen.
    <g transform={`rotate(${tilt}) translate(${x} ${y}) rotate(${-tilt})`}>
      <g className={styles.scrap} onAnimationEnd={onGone}>
        <g transform={`rotate(${tilt}) translate(${-x} ${-y})`}>
          <clipPath id={`flake-scrap-${cut.id}`}>
            <path d={cut.d} />
          </clipPath>
          <mask id={`flake-before-${cut.id}`} {...AREA}>
            <rect x={-150} y={-150} width={300} height={300} fill="#fff" />
            <Holes cuts={earlier} />
          </mask>
          <g mask={`url(#flake-before-${cut.id})`}>
            <path
              d={WEDGE_PATH}
              fill={PAPER}
              clipPath={`url(#flake-scrap-${cut.id})`}
            />
          </g>
        </g>
      </g>
    </g>
  );
}

/**
 * Little scissors with their tips at a point, facing the way the line is going.
 * The picture is 150 by 120 with the tips at 140,60, drawn here at a tenth of that size.
 */
export function Scissors({
  x,
  y,
  angle,
}: {
  x: number;
  y: number;
  angle: number;
}) {
  return (
    <image
      href={scissors}
      x={-14}
      y={-6}
      width={15}
      height={12}
      transform={`translate(${x} ${y}) rotate(${angle})`}
    />
  );
}
