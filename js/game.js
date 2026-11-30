import { TILE_COLORS } from "./palette.js";
import {
  VISITOR, SITE, emptyBoard, outcome, winningLine, chooseSiteMove,
} from "./ai.js";

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function createGameDialog(dialog, { timing, errorRate }) {
  const closeButton = dialog.querySelector(".dialog-close");
  const gameView = dialog.querySelector(".view-game");
  const pickerView = dialog.querySelector(".view-picker");
  const status = dialog.querySelector(".status");
  const boardElement = dialog.querySelector(".board");
  const swatchList = dialog.querySelector(".swatches");
  const confirmButton = dialog.querySelector(".confirm");

  const cells = [];
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.setAttribute("aria-label", `Cell ${i + 1}`);
    cell.addEventListener("click", () => playVisitor(i));
    boardElement.append(cell);
    cells.push(cell);
  }

  const swatches = TILE_COLORS.map((color) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "swatch";
    swatch.style.setProperty("--swatch", color.hex);
    swatch.title = color.name;
    if (color.key === "lightGrey") swatch.dataset.tone = "light";
    swatch.setAttribute("role", "radio");
    swatch.setAttribute("aria-checked", "false");
    swatch.setAttribute("aria-label", color.name);
    swatch.addEventListener("click", () => selectColor(color.key));
    swatchList.append(swatch);
    return { color, swatch };
  });

  let board = emptyBoard();
  let session = 0;
  let locked = true;
  let mustChoose = false;
  let selected = null;
  let onChosen = null;

  function render() {
    board.forEach((mark, i) => {
      cells[i].textContent = mark ?? "";
      cells[i].dataset.mark = mark ?? "";
      cells[i].disabled = locked || mark !== null;
    });
  }

  function setStatus(text, tone = "") {
    status.textContent = text;
    status.dataset.tone = tone;
  }

  function highlight(line, tone) {
    for (const i of line) cells[i].dataset.highlight = tone;
  }

  function resetBoard() {
    board = emptyBoard();
    for (const cell of cells) delete cell.dataset.highlight;
  }

  async function finish(result, current) {
    locked = true;
    render();
    if (result === VISITOR) {
      highlight(winningLine(board), "win");
      setStatus("You win!", "win");
      await wait(timing.winLineMs);
      if (current !== session) return;
      showPicker();
    } else if (result === SITE) {
      highlight(winningLine(board), "loss");
      setStatus("You lose. Close this window and try again.", "loss");
    } else {
      setStatus("Draw counts as a loss. Close this window and try again.", "loss");
    }
  }

  async function playSite() {
    const current = session;
    locked = true;
    render();
    setStatus("Thinking…");
    const delay = timing.thinkMinMs + Math.random() * (timing.thinkMaxMs - timing.thinkMinMs);
    await wait(delay);
    if (current !== session) return;

    board[chooseSiteMove(board, errorRate)] = SITE;
    const result = outcome(board);
    if (result) return finish(result, current);
    locked = false;
    render();
    setStatus("Your move.");
  }

  function playVisitor(index) {
    if (locked || board[index] !== null) return;
    board[index] = VISITOR;
    const result = outcome(board);
    if (result) return finish(result, session);
    playSite();
  }

  async function showPicker() {
    const current = session;
    mustChoose = true;
    closeButton.hidden = true;
    gameView.classList.add("fading");
    await wait(timing.fadeMs);
    if (current !== session) return;
    gameView.hidden = true;
    gameView.classList.remove("fading");
    pickerView.hidden = false;
    swatches[0].swatch.focus();
  }

  function selectColor(key) {
    selected = key;
    for (const { color, swatch } of swatches) {
      swatch.setAttribute("aria-checked", String(color.key === key));
    }
    confirmButton.disabled = false;
  }

  function close() {
    session++;
    locked = true;
    if (dialog.open) dialog.close();
  }

  closeButton.addEventListener("click", () => {
    if (!mustChoose) close();
  });

  dialog.addEventListener("cancel", (event) => {
    if (mustChoose) event.preventDefault();
    else session++;
  });

  confirmButton.addEventListener("click", () => {
    if (!selected) return;
    const callback = onChosen;
    const color = selected;
    mustChoose = false;
    close();
    callback?.(color);
  });

  return {
    open(onColorChosen) {
      session++;
      onChosen = onColorChosen;
      mustChoose = false;
      selected = null;
      confirmButton.disabled = true;
      for (const { swatch } of swatches) swatch.setAttribute("aria-checked", "false");
      closeButton.hidden = false;
      pickerView.hidden = true;
      gameView.hidden = false;
      gameView.classList.remove("fading");
      resetBoard();

      dialog.showModal();

      if (Math.random() < 0.5) {
        locked = false;
        render();
        setStatus("You play first. Your move.");
      } else {
        locked = true;
        render();
        setStatus("I play first.");
        const current = session;
        wait(500).then(() => {
          if (current === session) playSite();
        });
      }
    },
  };
}
