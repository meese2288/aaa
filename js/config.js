export const CONFIG = {
  TILE_SIZE: 16,      // 1マス = 16x16ドット
  VIEW_COLS: 20,      // 画面横マス数
  VIEW_ROWS: 15,      // 画面縦マス数
  GRID_STEP_PX: 4,    // 1フレームで進むpx数（16pxを4pxずつ＝4フレームで1マス進む）
  PALETTE: {
    '.': null,
    'K': '#1a1a1a',
    'S': '#ffcc99',
    'B': '#3366cc',
    'R': '#cc3333',
    'W': '#ffffff',
    'G': '#4a7c36',
    'T': '#234419',
    'U': '#3a6ea5',
  }
};
