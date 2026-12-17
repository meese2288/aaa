import { CONFIG } from './config.js';
import { isTileWalkable } from './map.js';

// 将来的にFirebaseやWebSocketと接続するための窓口クラス
export class NetworkManager {
  constructor(selfPlayer, onChat) {
    this.selfPlayer = selfPlayer;
    this.onChat = onChat;
    this.otherPlayers = new Map();

    // オンライン同期テスト用のダミー他プレイヤー（グリッド移動）
    this.otherPlayers.set('guest_1', {
      id: 'guest_1',
      name: 'Kaito',
      col: 6,
      row: 4,
      dir: 'right',
      tick: 0,
      stepToggle: false
    });

    this.otherPlayers.set('guest_2', {
      id: 'guest_2',
      name: 'Aoi',
      col: 12,
      row: 9,
      dir: 'down',
      tick: 15,
      stepToggle: false
    });
  }

  sendChat(text) {
    if (this.onChat) {
      this.onChat(this.selfPlayer.name, text);
    }
  }

  sync(blockedChecker) {
    for (const p of this.otherPlayers.values()) {
      p.tick++;
      if (p.tick >= 36) {
        p.tick = 0;
        const moves = [
          { dc: 0, dr: -1, dir: 'up' },
          { dc: 0, dr: 1, dir: 'down' },
          { dc: -1, dr: 0, dir: 'left' },
          { dc: 1, dr: 0, dir: 'right' }
        ];
        const m = moves[Math.floor(Math.random() * moves.length)];
        p.dir = m.dir;
        const nc = p.col + m.dc;
        const nr = p.row + m.dr;
        if (isTileWalkable(nc, nr, blockedChecker)) {
          p.col = nc;
          p.row = nr;
          p.stepToggle = !p.stepToggle;
        }
      }
    }
  }

  drawOthers(ctx, camX, camY, sprites, tick) {
    const T = CONFIG.TILE_SIZE;
    for (const p of this.otherPlayers.values()) {
      const sx = Math.round(p.col * T - camX);
      const sy = Math.round(p.row * T - camY);
      const sprite = p.stepToggle
        ? (Math.floor(tick / 20) % 2 === 0 ? sprites.otherStand : sprites.otherStep)
        : sprites.otherStand;

      ctx.drawImage(sprite, sx, sy);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, sx + T / 2, sy - 2);
    }
  }
}
