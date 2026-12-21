/**
 * Animates a copy of a sticker from where it sits to the sticker book button.
 * The copy is fixed to the viewport so no parent can clip it or paint over it.
 */
export function flyToBook(source: HTMLElement, tilt: number): Promise<void> {
  const rect = source.getBoundingClientRect();
  const w = source.offsetWidth;
  const h = source.offsetHeight;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${cx - w / 2}px`,
    top: `${cy - h / 2}px`,
    width: `${w}px`,
    height: `${h}px`,
    margin: "0",
    zIndex: "2000",
    pointerEvents: "none",
  });
  // A modal dialog sits above the rest of the page, so the copy has to live inside it.
  (source.closest("dialog") ?? document.body).append(ghost);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target = document.querySelector<HTMLElement>("[data-sticker-book]");
  let dx = 0;
  let dy = -80;
  let scale = 0.5;
  if (target) {
    // The book's button shows itself while a sticker is on its way, so even the first one has somewhere to land.
    target.dataset.incoming = "";
    const t = target.getBoundingClientRect();
    dx = t.left + t.width / 2 - cx;
    dy = t.top + t.height / 2 - cy;
    scale = Math.min(1, (t.width * 0.55) / Math.max(w, h));
  }

  const frames: Keyframe[] = reduceMotion
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { transform: `translate(0px, 0px) rotate(${tilt}deg) scale(1)`, opacity: 1, easing: "ease-out" },
        {
          transform: `translate(0px, -14px) rotate(${tilt - 12}deg) scale(1.25)`,
          opacity: 1,
          offset: 0.28,
          easing: "cubic-bezier(.5, 0, .3, 1)",
        },
        { transform: `translate(${dx}px, ${dy}px) rotate(${tilt + 16}deg) scale(${scale})`, opacity: 1, offset: 0.9 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${tilt + 16}deg) scale(${scale * 0.6})`, opacity: 0 },
      ];

  const animation = ghost.animate(frames, { duration: reduceMotion ? 150 : 950, fill: "forwards" });
  return animation.finished
    .then(
      () => {},
      () => {},
    )
    .finally(() => {
      ghost.remove();
      delete target?.dataset.incoming;
    });
}
