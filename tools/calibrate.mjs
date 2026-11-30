// Finds the AI error rate that gives a typical visitor about 2/3 wins.
// Usage: node tools/calibrate.mjs [targetWinRate] [gamesPerStep]
//
// The "typical visitor" model: takes an immediate win 90% of the time, blocks an
// immediate threat 80% of the time, otherwise picks a move weighted towards the
// center and corners. Draws count as losses. Who starts is a 50/50 coin flip.

import {
  VISITOR, SITE, emptyBoard, legalMoves, outcome, chooseSiteMove,
} from "../js/ai.js";

const target = Number(process.argv[2] ?? 2 / 3);
const games = Number(process.argv[3] ?? 40000);

function immediateWin(board, player) {
  for (const move of legalMoves(board)) {
    board[move] = player;
    const won = outcome(board) === player;
    board[move] = null;
    if (won) return move;
  }
  return null;
}

const WEIGHTS = [2, 1, 2, 1, 3, 1, 2, 1, 2];

function visitorMove(board) {
  const win = immediateWin(board, VISITOR);
  if (win !== null && Math.random() < 0.9) return win;
  const block = immediateWin(board, SITE);
  if (block !== null && Math.random() < 0.8) return block;
  const moves = legalMoves(board);
  const total = moves.reduce((sum, m) => sum + WEIGHTS[m], 0);
  let r = Math.random() * total;
  for (const m of moves) {
    r -= WEIGHTS[m];
    if (r < 0) return m;
  }
  return moves[moves.length - 1];
}

function winRate(errorRate) {
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const board = emptyBoard();
    let turn = Math.random() < 0.5 ? VISITOR : SITE;
    while (outcome(board) === null) {
      const move = turn === VISITOR ? visitorMove(board) : chooseSiteMove(board, errorRate);
      board[move] = turn;
      turn = turn === VISITOR ? SITE : VISITOR;
    }
    if (outcome(board) === VISITOR) wins++;
  }
  return wins / games;
}

let low = 0;
let high = 1;
for (let i = 0; i < 12; i++) {
  const mid = (low + high) / 2;
  if (winRate(mid) < target) low = mid;
  else high = mid;
}
const errorRate = (low + high) / 2;
console.log(`errorRate ≈ ${errorRate.toFixed(3)} (win rate ${winRate(errorRate).toFixed(3)})`);
