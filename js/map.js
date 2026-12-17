import { drawMap } from './map.js';
import { Player } from './player.js';
import { SPRITES } from './sprites.js';
import { NetworkManager } from './network.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const posInfo = document.getElementById('pos-info');

const keys = {};
window.addEventListener('keydown', (e) => { keys[e.key] = true; });
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

const player = new Player('me', 'You', 32, 32, true);
const network = new NetworkManager(player);

function gameLoop() {
  // 1. 更新
  player.update(keys);
  network.sync();

  // 2. 描画
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap(ctx);

  // 他プレイヤーの描画
  for (const other of network.getOtherPlayers()) {
    const p = new Player(other.id, other.name, other.x, other.y, false);
    p.draw(ctx, SPRITES.playerOther);
  }

  // 自分の描画
  player.draw(ctx, SPRITES.playerSelf);

  // UI更新
  posInfo.textContent = `X: ${Math.round(player.x)}, Y: ${Math.round(player.y)}`;

  requestAnimationFrame(gameLoop);
}

gameLoop();
