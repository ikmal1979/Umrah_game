import { Game } from './core/Game.js';

const game = new Game();
window.__misiUmrah = game; // handy for debugging in the console
game.init().catch((err) => {
  console.error(err);
  const t = document.getElementById('load-text');
  if (t) t.innerHTML = `Maaf, permainan gagal dimuatkan.<br><small>${String(err.message || err)}</small><br><small>Pastikan pelayar menyokong WebGL dan fail dihidangkan melalui pelayan web (bukan file://).</small>`;
});
