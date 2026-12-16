import { CONFIG } from './config.js';

function createSprite(pattern, paletteOverride = {}) {
  const palette = { ...CONFIG.PALETTE, ...paletteOverride };
  const h = pattern.length;
  const w = pattern[0].length;
  const scale = CONFIG.TILE_SIZE / Math.max(w, h);

  const canvas = document.createElement('canvas');
  canvas.width = CONFIG.TILE_SIZE;
  canvas.height = CONFIG.TILE_SIZE;
  const ctx = canvas.getContext('2d');

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = palette[pattern[y][x]];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.floor(x * scale),
          Math.floor(y * scale),
          Math.ceil(scale),
          Math.ceil(scale)
        );
      }
    }
  }
  return canvas;
}

const CHAR_STAND = [
  '..KKKK..',
  '.KHHHHK.',
  '.KSSSSK.',
  '.KSKSKS.',
  '..KBBK..',
  '.KBBBBK.',
  '..KBBK..',
  '..K..K..'
];

const CHAR_STEP = [
  '..KKKK..',
  '.KHHHHK.',
  '.KSSSSK.',
  '.KSKSKS.',
  '..KBBK..',
  '.KBBBBK.',
  '.K.BB.K.',
  '.K....K.'
];

const SLIME_A = [
  '........',
  '...KK...',
  '..KPPK..',
  '.KPPPPK.',
  '.KPWPKP.',
  'KPPPPPPK',
  'KppppppK',
  '.KKKKKK.'
];

const SLIME_B = [
  '........',
  '........',
  '...KK...',
  '..KPPK..',
  '.KPWPKP.',
  'KPPPPPPK',
  'KppppppK',
  '.KKKKKK.'
];

const NPC_SPRITE = [
  '..KKKK..',
  '.KYYYYK.',
  '.KSSSSK.',
  '.KSKSKS.',
  '..KYYK..',
  '.KYYYYK.',
  '..KYYK..',
  '..K..K..'
];

export const SPRITES = {
  selfStand: createSprite(CHAR_STAND),
  selfStep: createSprite(CHAR_STEP),
  otherStand: createSprite(CHAR_STAND, { 'B': '#dc3545', 'H': '#331d1d' }),
  otherStep: createSprite(CHAR_STEP, { 'B': '#dc3545', 'H': '#331d1d' }),
  npc: createSprite(NPC_SPRITE),
  slimeA: createSprite(SLIME_A),
  slimeB: createSprite(SLIME_B)
};
