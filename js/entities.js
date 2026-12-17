import { CONFIG } from './config.js';
import { isTileWalkable } from './map.js';

export class Npc {
  constructor(id, name, col, row, lines) {
    this.id = id;
    this.name = name;
    this.col = col;
    this.row = row;
    this.lines = lines;
  }

  draw(ctx, camX, camY, sprite) {
    const T = CONFIG.TILE_SIZE;
    const sx = Math.round(this.col * T - camX);
    const sy = Math.round(this.row * T - camY);
    ctx.drawImage(sprite, sx, sy);

    ctx.fillStyle = '#fde047';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, sx + T / 2, sy - 2);
  }
}

export class Monster {
  constructor(id, name, col, row, hp, atk, exp) {
    this.id = id;
    this.name = name;
    this.col = col;
    this.row = row;
    this.spawnCol = col;
    this.spawnRow = row;
    this.hp = hp;
    this.maxHp = hp;
    this.atk = atk;
    this.exp = exp;
    this.alive = true;
    this.respawnTimer = 0;
    this.moveTick = 0;
  }

  update(blockedChecker) {
    if (!this.alive) {
      this.respawnTimer--;
      if (this.respawnTimer <= 0) {
        this.alive = true;
        this.hp = this.maxHp;
        this.col = this.spawnCol;
        this.row = this.spawnRow;
      }
      return;
    }

    this.moveTick++;
    if (this.moveTick >= 45) {
      this.moveTick = 0;
      const dirs = [
        [0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]
      ];
      const [dc, dr] = dirs[Math.floor(Math.random() * dirs.length)];
      const nc = this.col + dc;
      const nr = this.row + dr;
      if (isTileWalkable(nc, nr, blockedChecker)) {
        this.col = nc;
        this.row = nr;
      }
    }
  }

  draw(ctx, camX, camY, sprites, tick) {
    if (!this.alive) return;
    const T = CONFIG.TILE_SIZE;
    const sx = Math.round(this.col * T - camX);
    const sy = Math.round(this.row * T - camY);
    const frame = Math.floor(tick / 20) % 2 === 0 ? sprites.slimeA : sprites.slimeB;
    ctx.drawImage(frame, sx, sy);

    ctx.fillStyle = '#fda4af';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.name} HP:${this.hp}`, sx + T / 2, sy - 2);
  }
}
