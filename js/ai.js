export const VISITOR = "X";
export const SITE = "O";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function emptyBoard() {
  return new Array(9).fill(null);
}

export function legalMoves(board) {
  const moves = [];
  for (let i = 0; i < 9; i++) if (board[i] === null) moves.push(i);
  return moves;
}

export function winningLine(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line;
  }
  return null;
}

// Returns "X", "O", "draw" or null when the game is still running.
export function outcome(board) {
  const line = winningLine(board);
  if (line) return board[line[0]];
  return board.every((cell) => cell !== null) ? "draw" : null;
}

function other(player) {
  return player === VISITOR ? SITE : VISITOR;
}

const cache = new Map();

function minimax(board, toMove, me, depth) {
  const key = board.map((c) => c ?? "-").join("") + toMove + me + depth;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const value = evaluate(board, toMove, me, depth);
  cache.set(key, value);
  return value;
}

function evaluate(board, toMove, me, depth) {
  const result = outcome(board);
  if (result === me) return 10 - depth;
  if (result === other(me)) return depth - 10;
  if (result === "draw") return 0;

  let best = toMove === me ? -Infinity : Infinity;
  for (const move of legalMoves(board)) {
    board[move] = toMove;
    const score = minimax(board, other(toMove), me, depth + 1);
    board[move] = null;
    best = toMove === me ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function bestMoves(board, player) {
  const work = board.slice();
  let bestScore = -Infinity;
  let moves = [];
  for (const move of legalMoves(work)) {
    work[move] = player;
    const score = minimax(work, other(player), player, 1);
    work[move] = null;
    if (score > bestScore) {
      bestScore = score;
      moves = [move];
    } else if (score === bestScore) {
      moves.push(move);
    }
  }
  return moves;
}

function pick(list, random) {
  return list[Math.floor(random() * list.length)];
}

// Plays an optimal move, except with probability `errorRate` where it plays
// any legal move at random.
export function chooseSiteMove(board, errorRate, random = Math.random) {
  const moves = legalMoves(board);
  if (random() < errorRate) return pick(moves, random);
  return pick(bestMoves(board, SITE), random);
}
