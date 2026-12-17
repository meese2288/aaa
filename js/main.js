import { CONFIG } from './config.js';
import { MAP_COLS, MAP_ROWS, drawMap } from './map.js';
import { Player } from './player.js';
import { Npc, Monster } from './entities.js';
import { SPRITES } from './sprites.js';
import { NetworkManager } from './network.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const hudStats = document.getElementById('hud-stats');
const hudPos = document.getElementById('hud-pos');
const messageBox = document.getElementById('message-box');
const chatLog = document.getElementById('chat-log');

const keys = {};
let tick = 0;
let dialogIndex = 0;
let activeNpc = null;

function appendLog(msg) {
  const line = document.createElement('div');
  line.textContent = msg;
  chatLog.appendChild(line);
  chatLog.scrollTop = chatLog.scrollHeight;
}

const player = new Player('me', 'You', 2, 2, true);
const network = new NetworkManager(player, (sender, text) => {
  appendLog(`[${sender}] ${text}`);
});

const npcs = [
  new Npc('npc_1', '村長', 4, 2, [
    'ようこそドット絵のフィールドへ！',
    'Aボタンで話しかけ、Bボタンでスライムを倒せるぞ。'
  ])
];

const monsters = [
  new Monster('m_1', 'スライム', 8, 5, 12, 3, 10),
  new Monster('m_2', 'スライム', 14, 11, 12, 3, 10),
  new Monster('m_3', 'スライム', 18, 7, 15, 4, 15)
];

function isTileOccupied(col, row) {
  if (player.col === col && player.row === row) return true;
  for (const n of npcs) {
    if (n.col === col && n.row === row) return true;
  }
  for (const m of monsters) {
    if (m.alive && m.col === col && m.row === row) return true;
  }
  for (const op of network.otherPlayers.values()) {
    if (op.col === col && op.row === row) return true;
  }
  return false;
}

function showMessage(text) {
  messageBox.textContent = text;
  messageBox.classList.remove('hidden');
}

function hideMessage() {
  messageBox.classList.add('hidden');
  activeNpc = null;
  dialogIndex = 0;
}

function triggerActionA() {
  // メッセージ表示中なら送り・閉じ
  if (activeNpc) {
    dialogIndex++;
    if (dialogIndex < activeNpc.lines.length) {
      showMessage(`${activeNpc.name}：「${activeNpc.lines[dialogIndex]}」`);
    } else {
      hideMessage();
    }
    return;
  }
  if (!messageBox.classList.contains('hidden')) {
    hideMessage();
    return;
  }

  const front = player.getFrontTile();
  const targetNpc = npcs.find((n) => n.col === front.col && n.row === front.row);
  if (targetNpc) {
    activeNpc = targetNpc;
    dialogIndex = 0;
    showMessage(`${targetNpc.name}：「${targetNpc.lines[0]}」`);
    network.sendChat(`${targetNpc.name}に話しかけた`);
  }
}

function triggerActionB() {
  if (!messageBox.classList.contains('hidden')) {
    hideMessage();
    return;
  }

  const front = player.getFrontTile();
  const targetMonster = monsters.find(
    (m) => m.alive && m.col === front.col && m.row === front.row
  );

  if (!targetMonster) {
    appendLog('空振りした！（スライムの隣でBを押してみよう）');
    return;
  }

  targetMonster.hp -= player.atk;
  if (targetMonster.hp <= 0) {
    targetMonster.alive = false;
    targetMonster.respawnTimer = 300;
    appendLog(`${targetMonster.name}を倒した！（EXP +${targetMonster.exp}）`);
    player.gainExp(targetMonster.exp, appendLog);
  } else {
    appendLog(`${targetMonster.name}に ${player.atk} ダメージ！（残りHP:${targetMonster.hp}）`);
    const dmg = Math.max(1, targetMonster.atk - Math.floor(player.lv / 2));
    player.hp = Math.max(1, player.hp - dmg);
    appendLog(`${targetMonster.name}の反撃！ ${dmg} ダメージを受けた。`);
  }
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault();
  }
  keys[e.key] = true;

  if (e.key === 'Enter' || e.key === 'z' || e.key === 'Z') {
    triggerActionA();
  } else if (e.key === 'x' || e.key === 'X' || e.key === ' ') {
    triggerActionB();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

// タッチ操作バインド
document.querySelectorAll('[data-key]').forEach((btn) => {
  const key = btn.getAttribute('data-key');

  const press = (e) => {
    e.preventDefault();
    btn.classList.add('active');
    keys[key] = true;
    if (key === 'Enter') triggerActionA();
    if (key === 'x') triggerActionB();
  };

  const release = (e) => {
    e.preventDefault();
    btn.classList.remove('active');
    keys[key] = false;
  };

  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
});

function getCameraPos() {
  const viewW = CONFIG.VIEW_COLS * CONFIG.TILE_SIZE;
  const viewH = CONFIG.VIEW_ROWS * CONFIG.TILE_SIZE;
  const worldW = MAP_COLS * CONFIG.TILE_SIZE;
  const worldH = MAP_ROWS * CONFIG.TILE_SIZE;

  const targetX = player.x + CONFIG.TILE_SIZE / 2 - viewW / 2;
  const targetY = player.y + CONFIG.TILE_SIZE / 2 - viewH / 2;

  const camX = Math.max(0, Math.min(worldW - viewW, targetX));
  const camY = Math.max(0, Math.min(worldH - viewH, targetY));
  return { camX, camY };
}

function gameLoop() {
  tick++;

  const dialogOpen = !messageBox.classList.contains('hidden');
  if (!dialogOpen) {
    player.update(keys, (c, r) => isTileOccupied(c, r));
  }
  network.sync((c, r) => isTileOccupied(c, r));
  for (const m of monsters) {
    m.update((c, r) => isTileOccupied(c, r));
  }

  const { camX, camY } = getCameraPos();

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap(ctx, camX, camY);

  for (const n of npcs) {
    n.draw(ctx, camX, camY, SPRITES.npc);
  }
  for (const m of monsters) {
    m.draw(ctx, camX, camY, SPRITES, tick);
  }
  network.drawOthers(ctx, camX, camY, SPRITES, tick);
  player.draw(
    ctx,
    camX,
    camY,
    { stand: SPRITES.selfStand, step: SPRITES.selfStep },
    tick
  );

  hudStats.textContent = `LV.${player.lv} HP:${player.hp}/${player.maxHp} EXP:${player.exp}/${player.nextExp}`;
  hudPos.textContent = `POS (${player.col}, ${player.row})`;

  requestAnimationFrame(gameLoop);
}

appendLog('ドット絵オンラインRPG起動！村長に近づいてA、スライムに近づいてBを押そう。');
gameLoop();
