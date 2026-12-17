import { CONFIG } from './config.js';
import { isWalkable } from './map.js';

export class Player {
  constructor(id, name, x, y, isSelf = false) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.isSelf = isSelf;
  }

  update(keys) {
    if (!this.isSelf) return;

    let dx = 0;
    let dy = 0;
    if (keys['ArrowUp'] || keys['w'] || keys['W']) dy -= CONFIG.MOVE_SPEED;
    if (keys['ArrowDown'] || keys['s'] || keys['S']) dy += CONFIG.MOVE_SPEED;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) dx -= CONFIG.MOVE_SPEED;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) dx += CONFIG.MOVE_SPEED;

    // 斜め移動の速度補正
    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    if (isWalkable(this.x + dx, this.y)) this.x += dx;
    if (isWalkable(this.x, this.y + dy)) this.y += dy;
  }

  draw(ctx, sprite) {
    // ピクセル単位に丸めて滲みを防ぐ
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);
    ctx.drawImage(sprite, drawX, drawY);

    // 名前タグ
    ctx.fillStyle = '#ffffff';
    ctx.font = '6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, drawX + CONFIG.TILE_SIZE / 2, drawY - 2);
  }
}
