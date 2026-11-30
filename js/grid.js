import { hexOf } from "./palette.js";

export function createGrid(canvas, { cols, rows, viewportFill }, initialImage) {
  const ctx = canvas.getContext("2d");
  const colors = initialImage.slice();
  const overrides = new Map();
  let hovered = -1;
  let edgesX = [];
  let edgesY = [];

  function layout() {
    const maxWidth = window.innerWidth * viewportFill;
    const maxHeight = window.innerHeight * viewportFill;
    const tileSize = Math.min(maxWidth / cols, maxHeight / rows);
    const cssWidth = tileSize * cols;
    const cssHeight = tileSize * rows;
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);

    edgesX = Array.from({ length: cols + 1 }, (_, i) => Math.round((i * canvas.width) / cols));
    edgesY = Array.from({ length: rows + 1 }, (_, j) => Math.round((j * canvas.height) / rows));
    drawAll();
  }

  function displayColor(index) {
    return overrides.get(index) ?? hexOf(colors[index]);
  }

  function drawTile(index) {
    const x = index % cols;
    const y = Math.floor(index / cols);
    const left = edgesX[x];
    const top = edgesY[y];
    const width = edgesX[x + 1] - left;
    const height = edgesY[y + 1] - top;

    ctx.fillStyle = displayColor(index);
    ctx.fillRect(left, top, width, height);
    if (index === hovered) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.fillRect(left, top, width, height);
    }
  }

  function drawAll() {
    for (let i = 0; i < colors.length; i++) drawTile(i);
  }

  function tileAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((clientX - rect.left) / rect.width) * cols);
    const y = Math.floor(((clientY - rect.top) / rect.height) * rows);
    if (x < 0 || x >= cols || y < 0 || y >= rows) return -1;
    return y * cols + x;
  }

  function setHovered(index) {
    if (index === hovered) return;
    const previous = hovered;
    hovered = index;
    if (previous >= 0) drawTile(previous);
    if (hovered >= 0) drawTile(hovered);
  }

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") setHovered(tileAt(event.clientX, event.clientY));
  });
  canvas.addEventListener("pointerleave", () => setHovered(-1));
  window.addEventListener("resize", layout);
  layout();

  return {
    tileAt,
    clearHover() {
      setHovered(-1);
    },
    setColor(index, colorKey) {
      colors[index] = colorKey;
      drawTile(index);
    },
    applyColors(map) {
      for (const [index, colorKey] of map) {
        if (index >= 0 && index < colors.length) colors[index] = colorKey;
      }
      drawAll();
    },
    setOverride(index, hex) {
      if (hex) overrides.set(index, hex);
      else overrides.delete(index);
      drawTile(index);
    },
  };
}
