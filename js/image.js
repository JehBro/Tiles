// Builds the initial picture: an original split-face mask (light half, dark half)
// with diamond eye holes, drawn only with the tile palette.

export function buildInitialImage(cols, rows) {
  const pixels = new Array(cols * rows);
  const set = (x, y, key) => {
    if (x >= 0 && x < cols && y >= 0 && y < rows) pixels[y * cols + x] = key;
  };

  const cx = (cols - 1) / 2;
  const cy = rows / 2 - 1;
  const faceRx = cols * 0.17;
  const faceRy = rows * 0.44;

  const faceValue = (x, y) => {
    const ny = (y - cy) / faceRy;
    const taper = ny > 0 ? 1 - 0.18 * ny * ny : 1;
    return ((x - cx) / (faceRx * taper)) ** 2 + ny ** 2;
  };

  const lightSide = (x) => x < cx;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ring = Math.hypot(x - cx, (y - cy) * 1.75);
      const halo = Math.floor(ring) % 9 === 0 && ring > 40;
      set(x, y, halo ? "grey" : "black");

      const f = faceValue(x, y);
      if (f <= 1) set(x, y, lightSide(x) ? "lightGrey" : "black");
      else if (f <= 1.12) set(x, y, "grey");
    }
  }

  for (let y = 0; y < rows; y++) {
    if (faceValue(cx, y) <= 1) {
      set(Math.floor(cx), y, "grey");
      set(Math.ceil(cx), y, "grey");
    }
  }

  for (const side of [-1, 1]) {
    const ex = cx + side * 10.5;
    const ey = cy - 6;
    const holeColor = side < 0 ? "black" : "lightGrey";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const d = Math.abs(x - ex) / 7 + Math.abs(y - ey) / 4;
        if (d <= 1) set(x, y, holeColor);
        else if (d <= 1.3) set(x, y, "grey");
      }
    }

    const tearX = Math.round(ex);
    for (let y = Math.round(ey + 6); y <= Math.round(ey + 12); y++) {
      set(tearX, y, holeColor);
    }
  }

  for (let x = Math.round(cx - 8); x <= Math.round(cx + 8); x++) {
    set(x, Math.round(cy + 17), lightSide(x) ? "black" : "lightGrey");
  }

  const sx = cx;
  const sy = cy - 23;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const d = Math.abs(x - sx) / 4 + Math.abs(y - sy) / 4.5;
      if (d <= 1) set(x, y, x < sx ? "black" : "lightGrey");
    }
  }

  return pixels;
}
