import { CONFIG } from './config.js';

// 0: 草地, 1: 壁(木), 2: 水(通行不可)
export const MAP_DATA = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// マス単位（col, row）で通行可能か判定
export function isTileWalkable(col, row) {
  if (!MAP_DATA[row] || MAP_DATA[row][col] === undefined) {
    return false;
  }
  return MAP_DATA[row][col] === 0;
}

export function drawMap(ctx) {
  const T = CONFIG.TILE_SIZE;
  for (let r = 0; r < MAP_DATA.length; r++) {
    for (let c = 0; c < MAP_DATA[r].length; c++) {
      const tile = MAP_DATA[r][c];
      if (tile === 0) ctx.fillStyle = CONFIG.PALETTE.G;
      if (tile === 1) ctx.fillStyle = CONFIG.PALETTE.T;
      if (tile === 2) ctx.fillStyle = CONFIG.PALETTE.U;
      ctx.fillRect(c * T, r * T, T, T);

      if (tile === 1) {
        ctx.fillStyle = '#183011';
        ctx.fillRect(c * T + 4, r * T + 4, T - 8, T - 8);
      }
    }
  }
}
