import { OpenPaper } from "../snowflakes/Paper";

/** A paper snowflake drawn from its holes, for a guestbook page or the editor's tray. */
export default function SnowflakeArt({ cuts }: { cuts: readonly string[] }) {
  return (
    <svg viewBox="-104 -104 208 208" aria-hidden="true">
      <OpenPaper cuts={cuts.map((d, id) => ({ id, d }))} />
    </svg>
  );
}
