import { BADGES, RUJUKAN } from '../data/content.js';
import { REPORT } from '../data/config.js';
import { MISSIONS } from '../data/missions.js';
import { LAYOUT } from '../world/World.js';
import { KAABAH, HIJR } from '../world/Models.js';

const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

/** Single modal used by activities and panels. */
class Modal {
  constructor(ui) {
    this.ui = ui;
    this.root = $('modal-root'); this.titleEl = $('modal-title'); this.iconEl = $('modal-icon');
    this.body = $('modal-body'); this.foot = $('modal-foot'); this.closeBtn = $('modal-close');
    this.isOpen = false; this.onClose = null; this.primary = null;
    this.closeBtn.addEventListener('click', () => { this.ui.sfx.click(); const cb = this.onClose; this.close(); cb?.(); });
  }
  open({ title = '', icon = '', body = '', buttons = [], closable = true, onClose = null } = {}) {
    this.isOpen = true;
    this.root.classList.remove('hidden');
    this.set({ title, icon, body, buttons, closable, onClose });
    this.ui.onModal?.(true);
  }
  set({ title, icon, body, buttons, closable, onClose } = {}) {
    if (title !== undefined) this.titleEl.textContent = title;
    if (icon !== undefined) this.iconEl.textContent = icon;
    if (body !== undefined) { this.body.innerHTML = ''; if (typeof body === 'string') this.body.innerHTML = body; else this.body.appendChild(body); this.body.scrollTop = 0; }
    if (buttons !== undefined) this.setButtons(buttons);
    if (closable !== undefined) this.closeBtn.classList.toggle('hidden', !closable);
    if (onClose !== undefined) this.onClose = onClose;
  }
  setButtons(buttons) {
    this.foot.innerHTML = ''; this.primary = null;
    for (const b of buttons) {
      const btn = el('button', `btn ${b.cls || ''}`, esc(b.label));
      if (b.disabled) btn.disabled = true;
      btn.addEventListener('click', () => { this.ui.sfx.click(); b.onClick?.(); });
      this.foot.appendChild(btn);
      if (b.primary) this.primary = btn;
      b.el = btn;
    }
  }
  close() {
    this.isOpen = false; this.onClose = null;
    this.root.classList.add('hidden');
    this.body.innerHTML = ''; this.foot.innerHTML = '';
    this.ui.onModal?.(false);
  }
  /** Keyboard shortcut (E / Enter) for the primary action. */
  activatePrimary() { if (this.primary && !this.primary.disabled && document.body.contains(this.primary)) this.primary.click(); }
}

export class UI {
  constructor(game) {
    this.game = game;
    this.sfx = game.sfx;
    this.modal = new Modal(this);
    this.toastsEl = $('toasts');
    this.mini = $('minimap').getContext('2d');
    this.calloutTimer = 0;
  }

  // ------------------------------------------------------------ loading / screens
  loading(p, text) { $('load-fill').style.width = `${Math.round(p * 100)}%`; if (text) $('load-text').textContent = text; }
  hideLoading() { $('loading').classList.add('hidden'); }
  showHUD(on) { $('hud').classList.toggle('hidden', !on); }
  showMenu(on) { $('main-menu').classList.toggle('hidden', !on); if (on) this.refreshMenu(); }

  refreshMenu() {
    const s = this.game.save;
    const lv = this.game.progress.levelInfo();
    const started = s.name || s.xp > 0;
    $('m-play').textContent = started ? '▶ Teruskan Pengembaraan' : '▶ Mula Bermain';
    $('menu-player').innerHTML = started ? `Assalamualaikum, <b>${esc(s.name || 'Jemaah')}</b> — Tahap ${lv.level} (${esc(lv.title)}) • ${s.xp} XP` : 'Selamat datang, tetamu Allah!';
  }

  // ------------------------------------------------------------ HUD
  updateHUD() {
    const s = this.game.save, lv = this.game.progress.levelInfo();
    $('hud-name').textContent = s.name || 'Jemaah';
    $('hud-level').textContent = `Tahap ${lv.level}`;
    $('hud-title').textContent = lv.title;
    $('hud-xp').textContent = lv.next ? `${s.xp} / ${lv.next}` : `${s.xp} (maksimum)`;
    $('hud-xpfill').style.width = `${Math.round(lv.pct * 100)}%`;
  }

  setObjective(mission, obj, state) {
    $('obj-mission').textContent = `Misi ${mission.num} • ${mission.title}`;
    if (!obj) {
      $('obj-text').textContent = 'Misi selesai! Buka menu Misi untuk meneruskan.';
      $('obj-steps').textContent = `${mission.objectives.length}/${mission.objectives.length}`;
      $('obj-arrow').style.visibility = 'hidden';
      $('obj-dist').textContent = '';
      return;
    }
    let text = obj.text;
    if (obj.type === 'visit') {
      const n = obj.targets.filter((t) => state.visited[t.id]).length;
      text += ` (${n}/${obj.targets.length})`;
    }
    $('obj-text').textContent = text;
    $('obj-steps').textContent = `Langkah ${state.step + 1}/${mission.objectives.length}`;
    $('obj-arrow').style.visibility = 'visible';
  }

  setObjectiveDirection(angle, dist) {
    const a = $('obj-arrow');
    a.style.transform = `rotate(${angle}rad)`;
    $('obj-dist').textContent = dist == null ? '' : dist < 4 ? 'Anda sudah tiba!' : `${Math.round(dist)} m`;
  }

  setPrompt(text) {
    const p = $('prompt'), btn = $('btn-interact');
    if (text) { $('prompt-text').textContent = text; p.classList.remove('hidden'); btn.disabled = false; btn.classList.add('ready'); }
    else { p.classList.add('hidden'); btn.disabled = true; btn.classList.remove('ready'); }
  }

  toast(msg, kind = '', dur = 2600) {
    const t = el('div', `toast ${kind}`, esc(msg));
    this.toastsEl.appendChild(t);
    while (this.toastsEl.children.length > 4) this.toastsEl.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, dur);
  }
  toastXP(n, reason) { this.toast(`+${n} XP${reason ? ' • ' + reason : ''}`, 'xp', 2200); }

  badgePopup(b) {
    const p = $('badge-pop');
    p.innerHTML = `<div class="bp-icon">${b.icon}</div><div class="bp-t">LENCANA BAHARU</div><div class="bp-n">${esc(b.name)}</div>`;
    p.classList.remove('hidden');
    p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    clearTimeout(this._badgeT);
    this._badgeT = setTimeout(() => p.classList.add('hidden'), 3200);
  }

  callout(text, extra = null, dur = 4.5) {
    const c = $('callout');
    c.innerHTML = `<div>${esc(text)}</div>${extra?.arabic ? `<div class="ar">${extra.arabic}</div>` : ''}${extra?.sub ? `<div class="sub">${esc(extra.sub)}</div>` : ''}`;
    c.classList.remove('hidden');
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    this.calloutTimer = dur;
  }

  sim(show, d = {}) {
    $('sim-panel').classList.toggle('hidden', !show);
    if (!show) return;
    if (d.title) $('sim-title').textContent = d.title;
    if (d.count !== undefined) $('sim-count').textContent = d.count;
    if (d.frac !== undefined) $('sim-fill').style.width = `${Math.round(d.frac * 100)}%`;
    if (d.sub) $('sim-sub').textContent = d.sub;
    if (d.time !== undefined) { const t = Math.floor(d.time); $('sim-time').textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }
  }

  talbiah(text) { const t = $('talbiah'); if (text) { t.textContent = text; t.classList.remove('hidden'); } else t.classList.add('hidden'); }

  update(dt) {
    if (this.calloutTimer > 0) { this.calloutTimer -= dt; if (this.calloutTimer <= 0) $('callout').classList.add('hidden'); }
  }

  // ------------------------------------------------------------ minimap
  drawMinimap(player, camYaw, targets) {
    const g = this.mini, W = 200, R = 75, sc = W / 2 / R;
    const px = player.position.x, pz = player.position.z;
    const cy = Math.cos(camYaw), sy = Math.sin(camYaw);
    g.save();
    g.clearRect(0, 0, W, W);
    g.beginPath(); g.arc(100, 100, 99, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#d9c7a3'; g.fillRect(0, 0, W, W);
    g.translate(100, 100);
    // rotate world so camera-forward is up: screen = [dx*cy - dz*sy, dx*sy + dz*cy]
    g.transform(cy * sc, sy * sc, -sy * sc, cy * sc, 0, 0);
    g.translate(-px, -pz);
    const A = LAYOUT.arcade, D = LAYOUT.arcadeDepth;
    g.fillStyle = '#8f7f68'; g.fillRect(-A - D, -A - D, (A + D) * 2, (A + D) * 2);
    g.fillStyle = '#f6f4ef'; g.fillRect(-A, -A, A * 2, A * 2);
    g.fillRect(-LAYOUT.gateS, A, LAYOUT.gateS * 2, D);
    g.fillRect(-A - D, -LAYOUT.gateW, D, LAYOUT.gateW * 2);
    const M = LAYOUT.masa;
    g.fillStyle = '#ecebe6'; g.fillRect(M.minX, M.minZ, M.maxX - M.minX, M.maxZ - M.minZ);
    g.fillStyle = '#35c46d'; g.fillRect(M.minX, LAYOUT.greenLights[0], M.maxX - M.minX, LAYOUT.greenLights[1] - LAYOUT.greenLights[0]);
    const P = LAYOUT.plaza;
    g.fillStyle = '#e4dfd4'; g.fillRect(P.minX, P.minZ, P.maxX - P.minX, P.maxZ - P.minZ);
    g.fillStyle = '#9a8a74';
    for (const h of [LAYOUT.safa, LAYOUT.marwah]) { g.beginPath(); g.arc(h.x, h.z, 5, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#111'; g.fillRect(-KAABAH.hw, -KAABAH.hd, KAABAH.hw * 2, KAABAH.hd * 2);
    g.strokeStyle = '#c9c4b8'; g.lineWidth = 1.2; g.beginPath(); g.arc(KAABAH.hw, 0, 4.5, -Math.PI / 2 + HIJR.gap, Math.PI / 2 - HIJR.gap); g.stroke();
    g.fillStyle = '#d6aa3f'; g.fillRect(-KAABAH.hw - 0.8, KAABAH.hd - 0.8, 1.6, 1.6);
    g.restore();

    // targets (clamped to the rim)
    for (const t of targets) {
      const dx = t.x - px, dz = t.z - pz;
      let sx = (dx * cy - dz * sy) * sc, syy = (dx * sy + dz * cy) * sc;
      const d = Math.hypot(sx, syy);
      if (d > 88) { sx = (sx / d) * 88; syy = (syy / d) * 88; }
      g.fillStyle = '#f5c84c'; g.strokeStyle = '#0b1f45'; g.lineWidth = 3;
      g.beginPath(); g.arc(100 + sx, 100 + syy, 8, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#0b1f45'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 100 + sx, 100 + syy + 1);
    }
    // player arrow
    const rel = player.yaw - camYaw;
    g.save(); g.translate(100, 100); g.rotate(Math.PI - rel);
    g.fillStyle = '#1c3a78'; g.strokeStyle = '#fff'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.fillStyle = '#e8b84a'; g.font = 'bold 13px system-ui'; g.textAlign = 'center'; g.fillText('▲', 100, 12);
  }

  // ------------------------------------------------------------ panels
  showMissions(onPick) {
    const g = this.game, ms = g.missions;
    const list = el('div', 'mission-list');
    for (const m of MISSIONS) {
      const st = g.save.missions[m.id];
      const unlocked = st.unlocked, active = g.save.activeMission === m.id;
      const pct = ms.missionPct(m.id);
      const card = el('div', `mission ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}`);
      card.innerHTML = `<div class="m-num">${unlocked ? m.num : '🔒'}</div>
        <div class="m-info"><div class="m-title">${esc(m.title)} ${st.completed ? '✅' : ''}</div>
        <div class="m-desc">${esc(m.desc)}</div><div class="m-bar"><i style="width:${pct}%"></i></div></div>`;
      if (active) {
        const ol = el('ul', 'obj-list');
        m.objectives.forEach((o, i) => {
          const li = el('li', i < st.step ? 'done' : i === st.step ? 'cur' : '', `${i < st.step ? '✔' : i === st.step ? '➤' : '○'} ${esc(o.text)}`);
          ol.appendChild(li);
        });
        card.querySelector('.m-info').appendChild(ol);
      }
      const btn = el('button', `btn ${active ? 'ghost' : 'gold'}`, !unlocked ? 'Terkunci' : active ? (st.completed ? 'Main Semula' : 'Aktif') : st.completed ? 'Ulang' : 'Mula');
      btn.style.flex = 'none';
      if (!unlocked || (active && !st.completed)) btn.disabled = true;
      btn.addEventListener('click', () => { this.sfx.click(); onPick(m.id); });
      card.appendChild(btn);
      list.appendChild(card);
    }
    const note = el('div', 'note', 'Misi dibuka satu demi satu. Selesaikan semua objektif untuk membuka misi seterusnya dan memperoleh lencana. XP hanya diberikan sekali bagi setiap objektif.');
    const wrap = el('div'); wrap.append(list, note);
    this.modal.open({ title: 'Senarai Misi', icon: '🗺️', body: wrap, buttons: [{ label: 'Tutup', primary: true, onClick: () => this.modal.close() }] });
  }

  showBadges() {
    const s = this.game.save;
    const grid = el('div', 'badge-grid');
    for (const b of BADGES) {
      const got = !!s.badges[b.id];
      grid.appendChild(el('div', `badge ${got ? 'got' : 'locked'}`, `<div class="b-icon">${b.icon}</div><div class="b-name">${esc(b.name)}</div><div class="b-desc">${esc(b.desc)}</div>${got ? `<div class="b-desc">🗓 ${new Date(s.badges[b.id]).toLocaleDateString('ms-MY')}</div>` : ''}`));
    }
    const n = Object.keys(s.badges).length;
    const wrap = el('div'); wrap.append(el('p', '', `Lencana dikumpul: <b>${n}/${BADGES.length}</b>`), grid);
    this.modal.open({ title: 'Lencana Pencapaian', icon: '🏅', body: wrap, buttons: [{ label: 'Tutup', primary: true, onClick: () => this.modal.close() }] });
  }

  showProgress() {
    const g = this.game, s = g.save, lv = g.progress.levelInfo();
    const acc = s.stats.answered ? Math.round((s.stats.correct / s.stats.answered) * 100) : 0;
    const done = MISSIONS.filter((m) => s.missions[m.id]?.completed).length;
    const fmt = (t) => (t ? `${Math.floor(t / 60)}m ${Math.round(t % 60)}s` : '—');
    const wrap = el('div');
    wrap.innerHTML = `<div class="stats">
      <div class="stat"><b>${s.xp}</b><span>Jumlah XP</span></div>
      <div class="stat"><b>${lv.level}</b><span>${esc(lv.title)}</span></div>
      <div class="stat"><b>${done}/${MISSIONS.length}</b><span>Misi selesai</span></div>
      <div class="stat"><b>${acc}%</b><span>Ketepatan (${s.stats.correct}/${s.stats.answered})</span></div>
      <div class="stat"><b>${fmt(s.stats.tawafBest)}</b><span>Tawaf terpantas</span></div>
      <div class="stat"><b>${fmt(s.stats.saieBest)}</b><span>Sa'ie terpantas</span></div>
      <div class="stat"><b>${fmt(s.stats.playTime)}</b><span>Masa bermain</span></div>
      <div class="stat"><b>${Object.keys(s.badges).length}</b><span>Lencana</span></div>
    </div>`;
    const t = el('table', 'best');
    t.innerHTML = '<tr><th>Misi</th><th>Kemajuan</th><th>Kuiz terbaik</th></tr>' + MISSIONS.map((m) => {
      const quizId = m.objectives[m.objectives.length - 1].activity;
      const best = s.best[quizId];
      return `<tr><td>${m.num}. ${esc(m.title)}</td><td>${g.missions.missionPct(m.id)}%</td><td>${best == null ? '—' : best + '%'}</td></tr>`;
    }).join('');
    wrap.appendChild(t);
    const row = el('div', 'btn-row');
    if (s.certificate) {
      const b = el('button', 'btn gold', '🎓 Lihat Sijil Duta Umrah');
      b.addEventListener('click', () => this.showCertificate());
      row.appendChild(b);
    }
    const r = el('button', 'btn', '📤 Laporan untuk Guru');
    r.addEventListener('click', () => this.showReport());
    row.appendChild(r);
    wrap.appendChild(row);
    this.modal.open({ title: 'Kemajuan Pembelajaran', icon: '📊', body: wrap, buttons: [{ label: 'Tutup', primary: true, onClick: () => this.modal.close() }] });
  }

  showSettings() {
    const g = this.game, st = g.save.settings;
    const wrap = el('div');
    wrap.innerHTML = `
      <div class="setting"><div><b>Kualiti Grafik</b><div class="dnd-instr">Rendah untuk telefon lama. Perubahan dimuat semula.</div></div>
        <select id="set-quality"><option value="auto">Auto</option><option value="low">Rendah</option><option value="medium">Sederhana</option><option value="high">Tinggi</option></select></div>
      <div class="setting"><b>Bunyi</b><button class="toggle ${st.sound ? 'on' : ''}" id="set-sound" aria-label="Bunyi"></button></div>
      <div class="setting"><b>Peta mini</b><button class="toggle ${st.showMinimap ? 'on' : ''}" id="set-map" aria-label="Peta mini"></button></div>
      <div class="setting"><b>Kepekaan kamera</b><input type="range" id="set-sens" min="0.4" max="2" step="0.1" value="${st.sensitivity}"></div>
      <div class="setting"><div><b>Profil pemain</b><div class="dnd-instr">Nama, kod kelas dan watak (lelaki / perempuan).</div></div><button class="btn" id="set-name">✏️ Tukar Profil</button></div>
      <div class="setting"><div><b>Set semula kemajuan</b><div class="dnd-instr">Padam semua XP, lencana dan misi.</div></div><button class="btn danger" id="set-reset">Set Semula</button></div>`;
    this.modal.open({ title: 'Tetapan', icon: '⚙️', body: wrap, buttons: [{ label: 'Tutup', primary: true, onClick: () => this.modal.close() }] });
    const q = wrap.querySelector('#set-quality'); q.value = st.quality;
    q.addEventListener('change', () => { st.quality = q.value; g.persist(); location.reload(); });
    wrap.querySelector('#set-sound').addEventListener('click', (e) => { st.sound = !st.sound; g.sfx.enabled = st.sound; e.target.classList.toggle('on', st.sound); g.persist(); });
    wrap.querySelector('#set-map').addEventListener('click', (e) => { st.showMinimap = !st.showMinimap; $('minimap').classList.toggle('hidden', !st.showMinimap); e.target.classList.toggle('on', st.showMinimap); g.persist(); });
    wrap.querySelector('#set-sens').addEventListener('input', (e) => { st.sensitivity = parseFloat(e.target.value); g.rig.sensitivity = st.sensitivity; g.persist(); });
    wrap.querySelector('#set-name').addEventListener('click', () => this.askProfile(() => this.showSettings()));
    wrap.querySelector('#set-reset').addEventListener('click', () => {
      this.modal.open({ title: 'Set Semula Kemajuan?', icon: '⚠️', body: '<p>Semua XP, lencana, misi dan sijil akan dipadam. Tindakan ini <b>tidak boleh dibatalkan</b>.</p>',
        buttons: [{ label: 'Batal', primary: true, onClick: () => this.showSettings() }, { label: 'Ya, padam semua', cls: 'danger', onClick: () => g.resetProgress() }] });
    });
  }

  showHelp() {
    const wrap = el('div');
    wrap.innerHTML = `<div class="help-grid">
      <div><h3>💻 Komputer</h3><ul><li><b>WASD / Anak panah</b> — bergerak</li><li><b>Shift</b> — berlari</li><li><b>Seret tetikus</b> — pusing kamera</li><li><b>Roda tetikus</b> — zum</li><li><b>E</b> — berinteraksi / teruskan</li><li><b>Space</b> — lompat</li><li><b>M</b> — misi • <b>Esc</b> — jeda</li></ul></div>
      <div><h3>📱 Telefon / Tablet</h3><ul><li><b>Sentuh & seret di kiri</b> — joystick</li><li>Tolak joystick sepenuhnya untuk berlari</li><li><b>Seret di kanan</b> — pusing kamera</li><li><b>INTERAKSI</b> — berinteraksi</li></ul><p>Main dalam mod <b>landskap</b> untuk pengalaman terbaik.</p></div>
      <div><h3>🎯 Cara bermain</h3><ul><li>Ikut <b>objektif</b> di atas skrin. Anak panah emas menunjukkan arah.</li><li>Objek bertanda <b>!</b> emas ialah sasaran semasa; <b>✓</b> hijau bermaksud selesai.</li><li>Hampiri objek yang bercahaya, kemudian tekan <b>E</b> atau <b>INTERAKSI</b>.</li></ul></div>
      <div><h3>⭐ Ganjaran</h3><ul><li>Dapatkan <b>XP</b> untuk setiap objektif dan jawapan.</li><li>Naik tahap dan kumpul <b>lencana</b>.</li><li>Kemajuan disimpan <b>automatik</b> dalam pelayar.</li></ul></div>
    </div>
    <div class="note"><b>Nota kandungan:</b> Kandungan disusun berdasarkan sukatan Pendidikan Islam Tingkatan 4 (KSSM) mengikut mazhab Syafie. Simulasi dalam permainan ini dipermudahkan untuk tujuan pembelajaran (contohnya jarak dan susun atur tempat). Guru Pendidikan Islam digalakkan menyemak kandungan dalam fail <code>js/data/content.js</code> sebelum digunakan di dalam kelas.</div>`;
    this.modal.open({ title: 'Cara Bermain', icon: '❓', body: wrap, buttons: [{ label: 'Faham!', cls: 'gold', primary: true, onClick: () => this.modal.close() }] });
  }

  /** Name, class code and character (male / female). Nothing is sent to any server. */
  askProfile(after) {
    const g = this.game, sv = g.save;
    let gender = sv.gender || '';
    const wrap = el('div');
    wrap.innerHTML = `<p>Maklumat ini dipaparkan pada HUD, sijil dan laporan anda. (Disimpan dalam pelayar ini sahaja — tidak dihantar ke mana-mana pelayan.)</p>
      <label class="field-label" for="pf-name">Nama</label>
      <input class="name-input" id="pf-name" maxlength="40" placeholder="Contoh: Ahmad bin Ali">
      <label class="field-label" for="pf-kelas">Kelas / kod kelas <span class="muted">(pilihan)</span></label>
      <input class="name-input" id="pf-kelas" maxlength="20" placeholder="Contoh: 4 Bestari">
      <div class="field-label">Pilih watak anda</div>
      <div class="gender-pick">
        <button type="button" class="gender-opt" data-g="L"><span class="g-ic">🧔🏽</span><b>Lelaki</b><small>Pakaian ihram 2 helai • idtiba' & ramal</small></button>
        <button type="button" class="gender-opt" data-g="P"><span class="g-ic">🧕🏽</span><b>Perempuan</b><small>Pakaian biasa menutup aurat • muka & tapak tangan terbuka</small></button>
      </div>
      <div class="fb"></div>`;
    const name = wrap.querySelector('#pf-name'), kelas = wrap.querySelector('#pf-kelas');
    name.value = sv.name || ''; kelas.value = sv.kelas || '';
    const opts = wrap.querySelectorAll('.gender-opt');
    const mark = () => opts.forEach((b) => b.classList.toggle('on', b.dataset.g === gender));
    opts.forEach((b) => b.addEventListener('click', () => { this.sfx.click(); gender = b.dataset.g; mark(); }));
    mark();
    const ok = () => {
      if (!gender) { wrap.querySelector('.fb').innerHTML = '<div class="feedback no"><b>Sila pilih watak</b>Pilih Lelaki atau Perempuan.</div>'; return; }
      sv.name = name.value.trim().slice(0, 40) || 'Jemaah';
      sv.kelas = kelas.value.trim().slice(0, 20);
      g.setGender(gender);
      g.persist(); this.updateHUD(); this.modal.close(); after?.();
    };
    for (const i of [name, kelas]) i.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); e.stopPropagation(); });
    this.modal.open({ title: 'Profil Pemain', icon: '🧑', body: wrap, closable: false, buttons: [{ label: 'Simpan', cls: 'gold', primary: true, onClick: ok }] });
    setTimeout(() => name.focus(), 50);
  }

  showPause(handlers) {
    const wrap = el('div', 'menu-buttons');
    const mk = (label, cb, cls = '') => { const b = el('button', `btn ${cls}`, label); b.addEventListener('click', () => { this.sfx.click(); cb(); }); wrap.appendChild(b); };
    mk('▶ Sambung', () => this.modal.close(), 'gold big');
    mk('🗺️ Misi', handlers.missions);
    mk('📊 Kemajuan', () => this.showProgress());
    mk('🏅 Lencana', () => this.showBadges());
    mk('⚙️ Tetapan', () => this.showSettings());
    mk('❓ Cara Bermain', () => this.showHelp());
    mk('📚 Rujukan', () => this.showReferences());
    mk('🔁 Ulang Misi', handlers.restart);
    mk('🏠 Menu Utama', handlers.mainMenu);
    this.modal.open({ title: 'Permainan Dijeda', icon: '⏸', body: wrap, buttons: [] });
  }

  showCertificate() {
    const s = this.game.save, c = s.certificate;
    if (!c) return;
    const wrap = el('div');
    wrap.innerHTML = `<div class="cert">
      <div style="font-size:40px">🕋</div>
      <div style="letter-spacing:.2em;font-weight:800;color:#a9822c">SIJIL PENCAPAIAN</div>
      <h2>DUTA UMRAH</h2>
      <div>Dengan ini diperakui bahawa</div>
      <div class="cname">${esc(s.name || 'Jemaah')}</div>
      ${s.kelas ? `<div class="ckelas">Kelas: <b>${esc(s.kelas)}</b></div>` : ''}
      <div>telah berjaya menamatkan <b>MISI UMRAH</b><br>(Pendidikan Islam Tingkatan 4 • KSSM)</div>
      <p class="cmeta">Markah peperiksaan akhir: <b>${c.score}%</b> • Jumlah XP: <b>${c.xp}</b> • Tarikh: <b>${esc(c.date)}</b></p>
    </div>`;
    this.modal.open({ title: 'Sijil Duta Umrah', icon: '🎓', body: wrap, buttons: [
      { label: '🖨️ Cetak', onClick: () => { try { window.print(); } catch { this.toast('Cetakan tidak disokong di sini.'); } } },
      { label: '📤 Laporan Guru', onClick: () => this.showReport() },
      { label: 'Tutup', cls: 'gold', primary: true, onClick: () => this.modal.close() }] });
  }

  // ------------------------------------------------------------ teacher report
  reportData() {
    const g = this.game, s = g.save;
    const done = MISSIONS.filter((m) => s.missions[m.id]?.completed);
    const acc = s.stats.answered ? Math.round((s.stats.correct / s.stats.answered) * 100) : 0;
    const exam = s.certificate ? `${s.certificate.score}%` : (s.best.final_exam != null ? `${s.best.final_exam}%` : 'Belum');
    const lines = MISSIONS.map((m) => {
      const quizId = m.objectives[m.objectives.length - 1].activity;
      const best = s.best[quizId];
      return `${s.missions[m.id]?.completed ? '✔' : '✖'} Misi ${m.num} ${m.title}: ${g.missions.missionPct(m.id)}%${best != null ? ` (kuiz ${best}%)` : ''}`;
    });
    const mins = Math.round(s.stats.playTime / 60);
    return {
      nama: s.name || 'Jemaah', kelas: s.kelas || '-', jantina: s.gender === 'P' ? 'Perempuan' : 'Lelaki',
      misi: `${done.length}/${MISSIONS.length}`, peperiksaan: exam, xp: String(s.xp),
      ketepatan: `${acc}% (${s.stats.correct}/${s.stats.answered})`,
      ringkasan: `${lines.join('; ')}; Lencana ${Object.keys(s.badges).length}; Masa bermain ${mins} minit`,
      text: ['MISI UMRAH — Laporan Pelajar', `Nama: ${s.name || 'Jemaah'}`, `Kelas: ${s.kelas || '-'}`,
        `Misi selesai: ${done.length}/${MISSIONS.length}`, ...lines, `Peperiksaan akhir: ${exam}`, `Jumlah XP: ${s.xp}`,
        `Ketepatan menjawab: ${acc}% (${s.stats.correct}/${s.stats.answered})`, `Lencana: ${Object.keys(s.badges).length}`,
        `Masa bermain: ${mins} minit`, `Tarikh laporan: ${new Date().toLocaleString('ms-MY')}`].join('\n'),
    };
  }

  showReport() {
    const d = this.reportData();
    const formOK = !!(REPORT.formUrl && Object.values(REPORT.fields).some(Boolean));
    const wrap = el('div');
    wrap.innerHTML = `<p>Hantar keputusan ini kepada guru anda. ${formOK ? 'Tekan <b>Hantar ke Google Form</b>, kemudian tekan <b>Submit</b> pada borang.' : 'Tekan <b>Salin</b>, kemudian tampal (paste) dalam WhatsApp atau Google Classroom guru anda.'}</p>
      ${!this.game.save.kelas ? '<div class="feedback no"><b>Kelas belum diisi</b>Isi kelas anda melalui Tetapan → Tukar Profil supaya guru mudah mengenal pasti anda.</div>' : ''}
      <textarea class="report-box" readonly rows="11"></textarea>`;
    wrap.querySelector('textarea').value = d.text;
    const buttons = [{ label: '📋 Salin', onClick: async () => {
      const ta = wrap.querySelector('textarea');
      try { await navigator.clipboard.writeText(d.text); this.toast('Laporan disalin! Tampal dan hantar kepada guru.', 'xp'); }
      catch { ta.focus(); ta.select(); try { document.execCommand('copy'); this.toast('Laporan disalin!', 'xp'); } catch { this.toast('Pilih teks dan salin secara manual.'); } }
    } }];
    if (formOK) buttons.push({ label: '📤 Hantar ke Google Form', cls: 'gold', onClick: () => {
      const q = new URLSearchParams({ usp: 'pp_url' });
      for (const [k, entry] of Object.entries(REPORT.fields)) if (entry) q.set(entry, d[k] ?? '');
      window.open(`${REPORT.formUrl}?${q.toString()}`, '_blank', 'noopener');
    } });
    buttons.push({ label: 'Tutup', primary: true, onClick: () => this.modal.close() });
    this.modal.open({ title: 'Laporan untuk Guru', icon: '📤', body: wrap, buttons });
  }

  showReferences() {
    const wrap = el('div');
    wrap.innerHTML = `<p>Kandungan permainan ini disusun mengikut mazhab Syafie seperti yang diamalkan di Malaysia, berpandukan sumber berikut:</p>
      <ol class="ref-list">${RUJUKAN.map((r) => `<li><b>${esc(r.t)}</b><br><span class="muted">${esc(r.d)}</span></li>`).join('')}</ol>
      <div class="note">Simulasi dipermudahkan untuk tujuan pembelajaran. Untuk persoalan hukum sebenar ketika menunaikan umrah, rujuk pembimbing ibadah yang bertauliah.</div>`;
    this.modal.open({ title: 'Rujukan', icon: '📚', body: wrap, buttons: [{ label: 'Tutup', cls: 'gold', primary: true, onClick: () => this.modal.close() }] });
  }
}
