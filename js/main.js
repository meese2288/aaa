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
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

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
    '村人との会話も、スライムとの戦闘も「決定」キーでできるぞ。'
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

function attackMonster(targetMonster) {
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

// 会話・戦闘・メッセージ送りをすべて同じ「決定」アクションに集約
function triggerConfirm() {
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

  // 1. 目の前に村人（NPC）がいれば会話を開始
  const targetNpc = npcs.find((n) => n.col === front.col && n.row === front.row);
  if (targetNpc) {
    activeNpc = targetNpc;
    dialogIndex = 0;
    showMessage(`${targetNpc.name}：「${targetNpc.lines[0]}」`);
    return;
  }

  // 2. 目の前にエネミーがいれば戦闘（攻撃）を開始
  const targetMonster = monsters.find(
    (m) => m.alive && m.col === front.col && m.row === front.row
  );
  if (targetMonster) {
    attackMonster(targetMonster);
    return;
  }

  appendLog('目の前には何もない。');
}

// チャット送信
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  network.sendChat(text);
  chatInput.value = '';
  chatInput.blur();
});

// キーボード操作（チャット入力中は移動・決定キーを無効化）
window.addEventListener('keydown', (e) => {
  if (document.activeElement === chatInput) return;

  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault();
  }

  keys[e.key] = true;

  if (!e.repeat && (e.key === 'Enter' || e.key === 'z' || e.key === 'Z' || e.key === ' ')) {
    triggerConfirm();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

// タッチ十字キー＆決定ボタン
document.querySelectorAll('.pad-btn[data-key]').forEach((btn) => {
  const key = btn.getAttribute('data-key');

  const press = (e) => {
    e.preventDefault();
    btn.classList.add('active');
    keys[key] = true;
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

const confirmBtn = document.getElementById('btn-a');
if (confirmBtn) {
  confirmBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    confirmBtn.classList.add('active');
    triggerConfirm();
  });
  const releaseConfirm = (e) => {
    e.preventDefault();
    confirmBtn.classList.remove('active');
  };
  confirmBtn.addEventListener('pointerup', releaseConfirm);
  confirmBtn.addEventListener('pointerleave', releaseConfirm);
  confirmBtn.addEventListener('pointercancel', releaseConfirm);
}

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

appendLog('起動完了！WASD / 矢印キーで移動、Z / Enter / 決定ボタンで会話・攻撃ができるぞ。');
gameLoop();
