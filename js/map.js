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

export function isWalkable(px, py) {
  const margin = 3; // 当たり判定を少し甘くして引っかかり防止
  const points = [
    [px + margin, py + margin],
    [px + CONFIG.TILE_SIZE - margin, py + margin],
    [px + margin, py + CONFIG.TILE_SIZE - margin],
    [px + CONFIG.TILE_SIZE - margin, py + CONFIG.TILE_SIZE - margin]
  ];

  for (const [x, y] of points) {
    const col = Math.floor(x / CONFIG.TILE_SIZE);
    const row = Math.floor(y / CONFIG.TILE_SIZE);
    if (!MAP_DATA[row] || MAP_DATA[row][col] !== 0) {
      return false;
    }
  }
  return true;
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

      // ドット感が出るように微細な枠線/模様
      if (tile === 1) {
        ctx.fillStyle = '#183011';
        ctx.fillRect(c * T + 4, r * T + 4, T - 8, T - 8);
      }
    }
  }
}
