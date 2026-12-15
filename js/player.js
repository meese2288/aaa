import { CONFIG } from './config.js';
import { isTileWalkable } from './map.js';

export class Player {
  constructor(id, name, col, row, isSelf = false) {
    const T = CONFIG.TILE_SIZE;
    this.id = id;
    this.name = name;
    this.col = col;
    this.row = row;
    this.x = col * T;
    this.y = row * T;
    this.targetX = this.x;
    this.targetY = this.y;
    this.isMoving = false;
    this.isSelf = isSelf;
  }

  // 外部（他プレイヤー同期など）からマス座標をセットする用
  setGridPos(col, row) {
    const T = CONFIG.TILE_SIZE;
    this.col = col;
    this.row = row;
    this.targetX = col * T;
    this.targetY = row * T;
    this.isMoving = true;
  }

  update(keys) {
    const T = CONFIG.TILE_SIZE;
    const step = CONFIG.GRID_STEP_PX;

    // 移動中なら目標マス（targetX, targetY）へ向かって進める
    if (this.isMoving) {
      if (this.x < this.targetX) this.x = Math.min(this.x + step, this.targetX);
      if (this.x > this.targetX) this.x = Math.max(this.x - step, this.targetX);
      if (this.y < this.targetY) this.y = Math.min(this.y + step, this.targetY);
      if (this.y > this.targetY) this.y = Math.max(this.y - step, this.targetY);

      if (this.x === this.targetX && this.y === this.targetY) {
        this.isMoving = false;
        this.col = Math.round(this.x / T);
        this.row = Math.round(this.y / T);
      }
      return;
    }

    if (!this.isSelf) return;

    // 停止中：次の1マスの入力をチェック（斜めなし・4方向）
    let dCol = 0;
    let dRow = 0;
    if (keys['ArrowUp'] || keys['w'] || keys['W']) dRow = -1;
    else if (keys['ArrowDown'] || keys['s'] || keys['S']) dRow = 1;
    else if (keys['ArrowLeft'] || keys['a'] || keys['A']) dCol = -1;
    else if (keys['ArrowRight'] || keys['d'] || keys['D']) dCol = 1;

    if (dCol !== 0 || dRow !== 0) {
      const nextCol = this.col + dCol;
      const nextRow = this.row + dRow;
      if (isTileWalkable(nextCol, nextRow)) {
        this.col = nextCol;
        this.row = nextRow;
        this.targetX = nextCol * T;
        this.targetY = nextRow * T;
        this.isMoving = true;
      }
    }
  }

  draw(ctx, sprite) {
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);
    ctx.drawImage(sprite, drawX, drawY);

    ctx.fillStyle = '#ffffff';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, drawX + CONFIG.TILE_SIZE / 2, drawY - 2);
  }
}
