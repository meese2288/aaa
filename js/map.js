import { CONFIG } from './config.js';

// 0: 草地, 1: 木(通行不可), 2: 水(通行不可)
// 32列 × 24行のフィールド
export const MAP_DATA = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,1,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,0,0,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

export const MAP_COLS = MAP_DATA[0].length;
export const MAP_ROWS = MAP_DATA.length;

export function isTileWalkable(col, row, blockedChecker = null) {
  if (row < 0 || row >= MAP_ROWS || col < 0 || col >= MAP_COLS) {
    return false;
  }
  if (MAP_DATA[row][col] !== 0) {
    return false;
  }
  if (blockedChecker && blockedChecker(col, row)) {
    return false;
  }
  return true;
}

export function drawMap(ctx, camX, camY) {
  const T = CONFIG.TILE_SIZE;
  const startCol = Math.max(0, Math.floor(camX / T));
  const endCol = Math.min(MAP_COLS - 1, Math.ceil((camX + CONFIG.VIEW_COLS * T) / T));
  const startRow = Math.max(0, Math.floor(camY / T));
  const endRow = Math.min(MAP_ROWS - 1, Math.ceil((camY + CONFIG.VIEW_ROWS * T) / T));

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tile = MAP_DATA[r][c];
      const sx = Math.round(c * T - camX);
      const sy = Math.round(r * T - camY);

      if (tile === 0) {
        ctx.fillStyle = ((r + c) % 2 === 0) ? CONFIG.PALETTE.G : CONFIG.PALETTE.g;
        ctx.fillRect(sx, sy, T, T);
      } else if (tile === 1) {
        ctx.fillStyle = CONFIG.PALETTE.G;
        ctx.fillRect(sx, sy, T, T);
        ctx.fillStyle = CONFIG.PALETTE.T;
        ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
        ctx.fillStyle = CONFIG.PALETTE.t;
        ctx.fillRect(sx + 5, sy + 5, T - 10, T - 10);
      } else if (tile === 2) {
        ctx.fillStyle = ((r + c) % 2 === 0) ? CONFIG.PALETTE.U : CONFIG.PALETTE.u;
        ctx.fillRect(sx, sy, T, T);
      }
    }
  }
}
