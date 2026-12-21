const SIZE = 1200;

/** Downloads the open snowflake as a PNG on a night-sky background. */
export async function savePicture(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  // Firefox only draws an SVG that says how big it is.
  copy.setAttribute("width", String(SIZE));
  copy.setAttribute("height", String(SIZE));
  const source = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No canvas");
    context.fillStyle = "#1a2634";
    context.fillRect(0, 0, SIZE, SIZE);
    context.drawImage(image, 0, 0, SIZE, SIZE);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("No picture");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(png);
    link.download = "snowflake.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  } finally {
    URL.revokeObjectURL(source);
  }
}
