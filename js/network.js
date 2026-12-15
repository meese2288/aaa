export class NetworkManager {
  constructor(selfPlayer) {
    this.selfPlayer = selfPlayer;
    this.otherPlayers = new Map();

    // マス座標（col, row）で管理するダミープレイヤー
    this.otherPlayers.set('bot1', {
      id: 'bot1',
      name: 'Guest_01',
      col: 10,
      row: 7,
      dir: 1,
      tick: 0
    });
  }

  sync() {
    const bot = this.otherPlayers.get('bot1');
    if (!bot) return;

    // 一定間隔（30フレームごと）に1マスずつカクカク歩かせる
    bot.tick++;
    if (bot.tick >= 30) {
      bot.tick = 0;
      bot.col += bot.dir;
      if (bot.col >= 13 || bot.col <= 8) {
        bot.dir *= -1;
      }
    }
  }

  getOtherPlayers() {
    return Array.from(this.otherPlayers.values());
  }
}
