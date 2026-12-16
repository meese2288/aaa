export const CONFIG = {
  TILE_SIZE: 16,       // 1マス = 16x16px
  VIEW_COLS: 20,       // 画面横タイル数 (320 / 16)
  VIEW_ROWS: 15,       // 画面縦タイル数 (240 / 16)
  GRID_STEP_PX: 4,     // 1フレームで進むpx数（4px × 4f = 16pxで1マス移動）
  PALETTE: {
    '.': null,
    'K': '#14171f',
    'S': '#ffcca0',
    'H': '#4a3222',
    'B': '#2f6fed',
    'R': '#dc3545',
    'Y': '#eab308',
    'G': '#4b8338',
    'g': '#3d6e2c',
    'T': '#24471a',
    't': '#172e10',
    'U': '#3672b5',
    'u': '#26548a',
    'P': '#c084fc',
    'p': '#7e22ce',
    'W': '#ffffff'
  }
};
