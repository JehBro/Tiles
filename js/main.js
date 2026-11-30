import { CONFIG } from "./config.js";
import { TILE_COLORS, hexOf } from "./palette.js";
import { buildInitialImage } from "./image.js";
import { createGrid } from "./grid.js";
import { createGameDialog } from "./game.js";
import { createStorage } from "./storage/index.js";

const canvas = document.getElementById("tiles");
const { cols, rows } = CONFIG.grid;

const grid = createGrid(canvas, CONFIG.grid, buildInitialImage(cols, rows));
const game = createGameDialog(document.getElementById("game-dialog"), {
  timing: CONFIG.timing,
  errorRate: CONFIG.ai.errorRate,
});

let storage;
try {
  storage = createStorage(CONFIG.storage);
} catch (error) {
  console.error(error);
  storage = createStorage({ ...CONFIG.storage, backend: "local" });
}

const flashing = new Set();

storage.load().then((colors) => grid.applyColors(colors)).catch(console.error);
storage.subscribe((colors) => grid.applyColors(colors));

function flash(index, finalColor) {
  flashing.add(index);
  const { flashCount, flashIntervalMs } = CONFIG.timing;
  let previous = null;
  let step = 0;

  const timer = window.setInterval(() => {
    if (step < flashCount) {
      const choices = TILE_COLORS.filter((c) => c.key !== previous);
      const next = choices[Math.floor(Math.random() * choices.length)];
      previous = next.key;
      grid.setOverride(index, next.hex);
      step++;
      return;
    }
    window.clearInterval(timer);
    grid.setOverride(index, null);
    grid.setColor(index, finalColor);
    flashing.delete(index);
  }, flashIntervalMs);
}

canvas.addEventListener("click", (event) => {
  const index = grid.tileAt(event.clientX, event.clientY);
  if (index < 0 || flashing.has(index)) return;
  grid.clearHover();
  game.open((color) => {
    if (!hexOf(color)) return;
    flash(index, color);
    storage.save(index, color).catch(console.error);
  });
});
