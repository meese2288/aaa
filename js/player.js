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
    this.dir = 'down'; // 'up' | 'down' | 'left' | 'right'
    this.isMoving = false;
    this.stepToggle = false;
    this.isSelf = isSelf;

    // RPGステータス
    this.lv = 1;
    this.hp = 20;
    this.maxHp = 20;
    this.atk = 6;
    this.exp = 0;
    this.nextExp = 20;
  }

  gainExp(amount, onLog) {
    this.exp += amount;
    while (this.exp >= this.nextExp) {
      this.exp -= this.nextExp;
      this.lv += 1;
      this.nextExp = Math.round(this.nextExp * 1.4);
      this.maxHp += 5;
      this.hp = this.maxHp;
      this.atk += 2;
      if (onLog) onLog(`★ レベルアップ！ LV.${this.lv} になった！（最大HP+5, 攻撃+2）`);
    }
  }

  getFrontTile() {
    let dCol = 0;
    let dRow = 0;
    if (this.dir === 'up') dRow = -1;
    if (this.dir === 'down') dRow = 1;
    if (this.dir === 'left') dCol = -1;
    if (this.dir === 'right') dCol = 1;
    return { col: this.col + dCol, row: this.row + dRow };
  }

  update(keys, blockedChecker) {
    const T = CONFIG.TILE_SIZE;
    const step = CONFIG.GRID_STEP_PX;

    if (this.isMoving) {
      if (this.x < this.targetX) this.x = Math.min(this.x + step, this.targetX);
      if (this.x > this.targetX) this.x = Math.max(this.x - step, this.targetX);
      if (this.y < this.targetY) this.y = Math.min(this.y + step, this.targetY);
      if (this.y > this.targetY) this.y = Math.max(this.y - step, this.targetY);

      if (this.x === this.targetX && this.y === this.targetY) {
        this.isMoving = false;
        this.col = Math.round(this.x / T);
        this.row = Math.round(this.y / T);
        this.stepToggle = !this.stepToggle;
      }
      return;
    }

    if (!this.isSelf) return;

    let dCol = 0;
    let dRow = 0;
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
      this.dir = 'up';
      dRow = -1;
    } else if (keys['ArrowDown'] || keys['s'] || keys['S']) {
      this.dir = 'down';
      dRow = 1;
    } else if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
      this.dir = 'left';
      dCol = -1;
    } else if (keys['ArrowRight'] || keys['d'] || keys['D']) {
      this.dir = 'right';
      dCol = 1;
    }

    if (dCol !== 0 || dRow !== 0) {
      const nextCol = this.col + dCol;
      const nextRow = this.row + dRow;
      if (isTileWalkable(nextCol, nextRow, blockedChecker)) {
        this.col = nextCol;
        this.row = nextRow;
        this.targetX = nextCol * T;
        this.targetY = nextRow * T;
        this.isMoving = true;
      }
    }
  }

  draw(ctx, camX, camY, sprites, tick) {
    const T = CONFIG.TILE_SIZE;
    const drawX = Math.round(this.x - camX);
    const drawY = Math.round(this.y - camY);

    const animFrame = this.isMoving
      ? (this.stepToggle ? sprites.step : sprites.stand)
      : (Math.floor(tick / 30) % 2 === 0 ? sprites.stand : sprites.step);

    ctx.drawImage(animFrame, drawX, drawY);

    ctx.fillStyle = '#ffffff';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, drawX + T / 2, drawY - 2);
  }
}
