import * as THREE from 'three';
import { SaveSystem, defaultSave } from './SaveSystem.js';
import { Input } from './Input.js';
import { Sfx } from './Audio.js';
import { World, LAYOUT } from '../world/World.js';
import { Player } from '../entities/Player.js';
import { CameraRig } from '../entities/CameraRig.js';
import { NPC, NPC_DEFS } from '../entities/NPC.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { MissionSystem } from '../systems/MissionSystem.js';
import { ProgressSystem } from '../systems/ProgressSystem.js';
import { TawafSim, SaieSim } from '../systems/Simulations.js';
import { UI } from '../ui/UI.js';
import { ActivityRunner } from '../ui/Activities.js';
import { probeAudio } from '../ui/Recitation.js';
import { ACTIVITIES, OBJECT_REVIEW, NPC_IDLE_LINES, ARABIC, RUMI } from '../data/content.js';
import { getMission, MISSIONS } from '../data/missions.js';

const QUALITY = {
  low: { pixelRatio: 1, antialias: false, shadows: false, shadowSize: 512, crowd: 30, crowdShadows: false },
  medium: { pixelRatio: 1.5, antialias: true, shadows: true, shadowSize: 1024, crowd: 60, crowdShadows: false },
  high: { pixelRatio: 2, antialias: true, shadows: true, shadowSize: 2048, crowd: 90, crowdShadows: true },
};
const HOTSPOTS = ['hs_hajar', 'hs_multazam', 'hs_hijr', 'hs_yamani', 'hs_maqam'];

function pickQuality(setting, isTouch) {
  if (setting !== 'auto' && QUALITY[setting]) return { name: setting, ...QUALITY[setting] };
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const name = isTouch ? (cores <= 4 || mem <= 3 ? 'low' : 'medium') : (cores >= 8 ? 'high' : 'medium');
  return { name, ...QUALITY[name] };
}

export class Game {
  constructor() {
    this.state = 'loading';
    this.save = SaveSystem.load() || defaultSave();
    this.sfx = new Sfx();
    this.sfx.enabled = this.save.settings.sound;
    this.busy = false;
    this.clock = new THREE.Clock();
    this.time = 0;
    this.fps = { acc: 0, frames: 0, low: 0 };
  }

  persist = () => {
    if (this.player && this.state === 'play') this.save.player = { x: +this.player.position.x.toFixed(2), z: +this.player.position.z.toFixed(2), yaw: +this.player.yaw.toFixed(2) };
    SaveSystem.save(this.save);
  };

  async init() {
    const canvas = document.getElementById('game');
    this.input = new Input(canvas);
    if (this.input.isTouch) document.body.classList.add('touch');
    this.quality = pickQuality(this.save.settings.quality, this.input.isTouch);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality.antialias, powerPreference: 'high-performance' });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.quality.pixelRatio);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 900);
    window.addEventListener('resize', () => this.onResize());

    this.ui = new UI(this);
    this.ui.onModal = (open) => { this.input.enabled = !open; this.input.reset(); if (open) this.ui.setPrompt(null); };
    this.progress = new ProgressSystem(this.save, this.ui, this.sfx, this.persist);
    this.missions = new MissionSystem(this.save, this.progress, this.ui, this.persist);
    this.activities = new ActivityRunner(this.ui, this.sfx, this.progress);

    this.world = new World(this.scene, this.quality);
    await this.world.build((p, t) => this.ui.loading(p * 0.9, t));

    this.player = new Player(this.scene, this.save.gender || 'L');
    this.player.blob.visible = !this.quality.shadows;
    this.rig = new CameraRig(this.camera);
    this.rig.sensitivity = this.save.settings.sensitivity;
    if (this.save.hair) this.player.char.setHair(this.save.hair);

    this.npcs = {};
    for (const [id, spot] of Object.entries(this.world.npcSpots)) if (NPC_DEFS[id]) this.npcs[id] = new NPC(id, this.scene, spot);
    this.player.object.traverse((o) => { if (o.isMesh) o.castShadow = this.quality.shadows; });

    this.interaction = new InteractionSystem(this.scene);
    for (const [id, a] of Object.entries(this.world.anchors)) this.interaction.register(id, a);
    for (const [id, npc] of Object.entries(this.npcs)) {
      this.interaction.register(id, { position: npc.object.position, radius: 2.8, meshes: [npc.char.body], height: npc.char.height * (npc.def.look.scale || 1) + 1.25, label: npc.def.name });
    }

    this.tawaf = new TawafSim(this._tawafHooks());
    this.saie = new SaieSim(this._saieHooks());

    this._bindControls();
    this.missions.on('changed', () => this.refreshObjective());
    this.missions.on('objective', (o) => { this.sfx.correct(); this.ui.toast(`✔ ${o.text}`); });
    this.missions.on('missionComplete', (m, next, first) => this.onMissionComplete(m, next, first));

    document.getElementById('minimap').classList.toggle('hidden', !this.save.settings.showMinimap);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.persist(); });
    setInterval(() => { if (this.state === 'play') this.persist(); }, 5000);

    probeAudio();
    this.ui.loading(1, 'Siap!');
    this.ui.hideLoading();
    this.state = 'menu';
    this.ui.showMenu(true);
    this.ui.updateHUD();
    this.refreshObjective();
    this.renderer.setAnimationLoop(() => this.loop());
  }

  // ------------------------------------------------------------ flow
  start() {
    this.state = 'play';
    this.ui.showMenu(false);
    this.ui.showHUD(true);
    const p = this.save.player;
    if (p && Number.isFinite(p.x)) this.placePlayer(p.x, p.z, p.yaw);
    else this.teleportToMissionStart();
    this.ui.updateHUD();
    this.refreshObjective();
    if (!this.save.name || !this.save.gender) this.ui.askProfile(() => this.welcome());
    else this.ui.toast(`Selamat kembali, ${this.save.name}!`);
  }

  get female() { return this.player?.female; }

  /** Switch between the male (ihram) and female character. */
  setGender(g) {
    this.save.gender = g === 'P' ? 'P' : 'L';
    if (this.player.gender !== this.save.gender) {
      this.cancelSims();
      this.player.setGender(this.save.gender, this.quality.shadows);
      this.player.char.setHair(this.save.hair);
    }
    this.persist();
  }

  welcome() {
    this.ui.callout('Ikut anak panah emas dan tanda ! untuk mencari objektif anda.', { sub: this.input.isTouch ? 'Joystick di kiri • Seret di kanan untuk kamera • Butang INTERAKSI' : 'WASD untuk bergerak • Seret tetikus untuk kamera • E untuk berinteraksi' }, 7);
  }

  placePlayer(x, z, yaw) {
    this.player.setPose(x, z, yaw);
    this.world.colliders.resolve(this.player.position, this.player.radius);
    this.rig.snap(this.player.position.clone().add(new THREE.Vector3(0, 1.6, 0)), yaw + Math.PI);
  }

  teleportToMissionStart() {
    const m = this.missions.mission;
    const s = m.start === 'mataf' ? LAYOUT.mataf : LAYOUT.spawn;
    this.placePlayer(s.x, s.z, Math.PI);
  }

  goToMenu() {
    this.ui.modal.close();
    this.persist();
    this.state = 'menu';
    this.ui.showHUD(false);
    this.ui.showMenu(true);
  }

  startMission(id, { teleport = true } = {}) {
    const m = getMission(id);
    if (!this.missions.startMission(id)) return;
    this.cancelSims();
    this.talbiahOn = false; this.ui.talbiah(null);
    if (m.objectives.some((o) => o.activity === 'act_tahallul')) { this.save.hair = 'normal'; this.player.char.setHair('normal'); }
    this.m6Start = null;
    if (this.ui.modal.isOpen) this.ui.modal.close();
    if (this.state !== 'play') this.start();
    if (teleport) this.teleportToMissionStart();
    this.refreshObjective();
    this.ui.toast(`Misi ${m.num}: ${m.title}`, 'level', 3000);
    this.persist();
  }

  resetProgress() {
    SaveSystem.clear();
    location.reload();
  }

  cancelSims() {
    if (this.tawaf.active) this.tawaf.stop();
    if (this.saie.active) this.saie.stop();
    this.player.char.setIdtiba(false);
    this.world.tawafLine.visible = false;
    this.ui.sim(false);
  }

  refreshObjective() {
    const m = this.missions.mission, o = this.missions.current();
    this.ui.setObjective(m, o, this.missions.state);
    this.interaction.setStates((id) => this.missions.targetState(id));
  }

  onMissionComplete(m, next, firstTime) {
    this.cancelSims();
    this.talbiahOn = false; this.ui.talbiah(null);
    setTimeout(() => {
      const wrap = document.createElement('div');
      wrap.className = 'result';
      wrap.innerHTML = `<div style="font-size:64px">🏆</div><div class="score" style="font-size:30px">MISI ${m.num} SELESAI!</div>
        <p><b>${m.title}</b></p><p>${firstTime ? 'Lencana baharu telah diperoleh.' : 'Anda telah mengulang misi ini.'}</p>
        ${next ? `<div class="feedback ok"><b>🔓 Misi ${next.num} dibuka: ${next.title}</b>${next.desc}</div>` : '<div class="feedback ok"><b>MasyaAllah! Anda telah menamatkan semua misi.</b>Anda kini seorang Duta Umrah. Semoga ilmu ini bermanfaat.</div>'}`;
      const buttons = [{ label: 'Tutup', onClick: () => this.ui.modal.close() }];
      if (next) buttons.push({ label: `Teruskan ke Misi ${next.num} ▶`, cls: 'gold', primary: true, onClick: () => this.startMission(next.id) });
      else if (this.save.certificate) buttons.push({ label: '🎓 Lihat Sijil', cls: 'gold', primary: true, onClick: () => this.ui.showCertificate() });
      this.ui.modal.open({ title: 'Tahniah!', icon: '🎉', body: wrap, buttons });
    }, 400);
  }

  // ------------------------------------------------------------ input binding
  _bindControls() {
    const inp = this.input;
    inp.bindTouch(document.getElementById('touch-layer'), document.getElementById('joy-base'), document.getElementById('joy-knob'));
    inp.on('interact', () => this.interact());
    inp.on('confirm', () => { if (this.ui.modal.isOpen) this.ui.modal.activatePrimary(); });
    inp.on('jump', () => { if (this.state === 'play' && !this.ui.modal.isOpen) this.player.jump(); });
    inp.on('pause', () => {
      if (this.state !== 'play') return;
      if (this.ui.modal.isOpen) { if (!this.busy) this.ui.modal.close(); return; }
      this.showPause();
    });
    inp.on('missions', () => { if (this.state === 'play' && !this.ui.modal.isOpen) this.showMissions(); });
    const click = (id, fn) => document.getElementById(id).addEventListener('click', () => { this.sfx.click(); fn(); });
    click('btn-missions', () => this.showMissions());
    click('btn-progress', () => this.ui.showProgress());
    click('btn-badges', () => this.ui.showBadges());
    click('btn-pause', () => this.showPause());
    document.getElementById('btn-interact').addEventListener('pointerdown', (e) => { e.preventDefault(); this.interact(); });
    document.getElementById('btn-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); this.player.jump(); });
    click('m-play', () => this.start());
    click('m-missions', () => this.showMissions());
    click('m-progress', () => this.ui.showProgress());
    click('m-badges', () => this.ui.showBadges());
    click('m-settings', () => this.ui.showSettings());
    click('m-help', () => this.ui.showHelp());
    click('m-rujukan', () => this.ui.showReferences());
  }

  showMissions() {
    this.ui.showMissions((id) => {
      if (id === this.save.activeMission && !this.missions.isCompleted(id)) return;
      this.startMission(id);
    });
  }

  showPause() {
    this.ui.showPause({
      missions: () => this.showMissions(),
      restart: () => { this.missions.restartMission(this.save.activeMission); this.startMission(this.save.activeMission); },
      mainMenu: () => this.goToMenu(),
    });
  }

  // ------------------------------------------------------------ interaction
  promptFor(id) {
    const o = this.missions.current();
    const isTarget = this.missions.currentTargets().includes(id);
    if (isTarget && o.type === 'tawaf' && !this.tawaf.active) return 'Mulakan Tawaf di Hajar Aswad';
    if (isTarget && o.type === 'saie' && !this.saie.active) return 'Mulakan Sa\'ie di Bukit Safa';
    if (id === 'hs_hajar' && this.tawaf.active) return 'Istilam (isyarat ke Hajar Aswad)';
    if (this.npcs[id]) return `Bercakap: ${this.npcs[id].def.name}`;
    if (id.startsWith('board_')) return `Baca: ${this.interaction.items.get(id).label}`;
    const verbs = { kaabah: 'Terokai: Kaabah', zamzam: 'Minum Air Zamzam', beg_jemaah: 'Periksa Beg Jemaah', miqat_pavilion: 'Masuk Masjid Miqat', safa: 'Bukit Safa', marwah: 'Bukit Marwah' };
    return verbs[id] || `Lihat: ${this.interaction.items.get(id).label}`;
  }

  interact() {
    if (this.state !== 'play') return;
    if (this.ui.modal.isOpen) { this.ui.modal.activatePrimary(); return; }
    if (this.busy) return;
    const f = this.interaction.focus;
    if (!f) return;
    this.busy = true;
    this.handleInteract(f.id).catch((e) => console.error(e)).finally(() => { this.busy = false; this.refreshObjective(); });
  }

  async runActivity(actId) {
    this.sfx.open();
    // Female players get the `<id>_p` version of an activity when one exists.
    const act = (this.female && ACTIVITIES[`${actId}_p`]) || ACTIVITIES[actId];
    return this.activities.run(act, { id: actId });
  }

  applyEffects(effects) {
    for (const e of effects || []) {
      if (e === 'shave' || e === 'trim') {
        this.save.hair = e === 'shave' ? 'shaved' : 'trimmed';
        this.player.char.setHair(this.save.hair);
        this.ui.callout(e === 'shave' ? 'Alhamdulillah — anda telah bercukur. Larangan ihram kini terangkat.'
          : this.female ? 'Alhamdulillah — anda telah menggunting sedikit rambut (sekadar hujung jari). Larangan ihram kini terangkat.'
          : 'Alhamdulillah — anda telah bergunting. Larangan ihram kini terangkat.');
      }
      if (e === 'talbiah') {
        this.talbiahOn = true;
        this.ui.talbiah(ARABIC.talbiah);
        this.ui.callout(`Anda kini dalam ihram. Sunat bertalbiah sehingga memulakan tawaf${this.female ? ' (wanita memperlahankan suara)' : ' (lelaki menguatkan suara)'}.`, { arabic: ARABIC.talbiah, sub: RUMI.talbiah }, 7);
      }
    }
  }

  async handleInteract(id) {
    const npc = this.npcs[id];
    npc?.talk();
    const o = this.missions.current();
    const isTarget = this.missions.currentTargets().includes(id);

    if (isTarget) {
      if (o.type === 'activity') {
        const res = await this.runActivity(o.activity);
        if (!res.completed) return;
        this.applyEffects([...res.effects, ...(o.effect ? [o.effect] : [])]);
        const scale = res.pct == null ? 1 : 0.5 + 0.5 * (res.pct / 100);
        if (o.id === 'm6_a') this.m6Start = this.save.stats.playTime;
        if (o.id === 'm6_g') {
          this.save.certificate = { date: new Date().toLocaleDateString('ms-MY'), xp: this.save.xp, score: res.pct ?? 100 };
          if (this.m6Start != null) {
            const t = this.save.stats.playTime - this.m6Start;
            if (!this.save.stats.m6Best || t < this.save.stats.m6Best) this.save.stats.m6Best = t;
          }
        }
        this.missions.completeObjective(o, scale);
        if (o.id === 'm6_g' && this.save.certificate) { this.save.certificate.xp = this.save.xp; this.persist(); }
        return;
      }
      if (o.type === 'visit') {
        const t = o.targets.find((x) => x.id === id);
        const res = await this.runActivity(t.activity);
        if (!res.completed) return;
        this.markExplored(id);
        this.missions.markVisited(id);
        return;
      }
      if (o.type === 'tawaf') {
        if (o.brief) { const r = await this.runActivity(o.brief); if (!r.completed) return; }
        this.startTawaf(o);
        return;
      }
      if (o.type === 'saie') {
        if (o.brief) { const r = await this.runActivity(o.brief); if (!r.completed) return; }
        this.startSaie(o);
        return;
      }
    }

    // ---- not the current target ----
    if (id === 'hs_hajar' && this.tawaf.active) {
      this.player.char.gesture('istilam');
      this.ui.callout('Istilam: berisyarat ke arah Hajar Aswad sambil bertakbir', { arabic: ARABIC.istilam, sub: RUMI.istilam });
      return;
    }
    if (id === 'zamzam') {
      this.player.char.gesture('doa', 2);
      await this.runActivity('zamzam');
      this.progress.awardBadge('b_zamzam');
      this.progress.addXPOnce('zamzam', 20, 'Minum air zamzam (sunat)');
      return;
    }
    const future = this.missions.futureObjectiveFor(id);
    if (future) {
      if (future.type === 'saie') this.ui.toast('Sa\'ie mesti dilakukan SELEPAS tawaf yang sah. Ikut tertib!', 'warn', 3500);
      else this.ui.toast(`Ikut tertib! Selesaikan dahulu: ${o.text}`, 'warn', 3500);
      this.sfx.wrong();
      return;
    }
    if (npc) {
      const lines = NPC_IDLE_LINES[id] || ['Assalamualaikum!'];
      npc.wave();
      this.ui.callout(`${npc.def.name}: "${lines[Math.floor(Math.random() * lines.length)]}"`);
      return;
    }
    const review = OBJECT_REVIEW[id];
    if (review) {
      const res = await this.runActivity(review);
      if (res.completed && HOTSPOTS.includes(id)) this.markExplored(id);
    }
  }

  markExplored(id) {
    if (!HOTSPOTS.includes(id)) return;
    this.save.explored[id] = true;
    if (HOTSPOTS.every((h) => this.save.explored[h])) this.progress.awardBadge('b_explorer');
  }

  // ------------------------------------------------------------ simulations
  startTawaf(o) {
    this.tawafObjective = o;
    this.tawaf.start(this.player, { female: this.female });
    if (!this.female) this.player.char.setIdtiba(true);
    this.player.char.gesture('istilam');
    this.world.tawafLine.visible = true;
    if (this.talbiahOn) { this.talbiahOn = false; this.ui.talbiah(null); this.ui.toast('Talbiah dihentikan apabila memulakan tawaf.'); }
    this.ui.sim(true, { title: 'TAWAF', count: 0, frac: 0, sub: 'Kaabah di sebelah KIRI', time: 0 });
    if (this.female) this.ui.callout('Bismillah! Mulakan tawaf dari garisan hijau Hajar Aswad, badan selari dengan Hajar Aswad.', { arabic: ARABIC.istilam, sub: 'Kaabah di sebelah kiri • 7 pusingan • Wanita berjalan seperti biasa (tiada idtiba\' dan ramal)' }, 6);
    else this.ui.callout('Bismillah! Mulakan tawaf dari garisan hijau Hajar Aswad, badan selari dengan Hajar Aswad. Bahu kanan dibuka (idtiba\').', { arabic: ARABIC.istilam, sub: 'Kaabah di sebelah kiri • 7 pusingan • Shift/joystick penuh untuk ramal' }, 6);
  }

  _tawafHooks() {
    return {
      progress: (laps, frac) => this.ui.sim(true, { count: laps, frac, time: this.tawaf.time }),
      lap: (n) => {
        this.sfx.lap();
        this.player.char.gesture('istilam');
        this.ui.callout(`Pusingan ${n} selesai! Istilam ke arah Hajar Aswad.`, { arabic: ARABIC.istilam, sub: n < 3 && !this.female ? 'Sunat ramal (berlari-lari anak) pada 3 pusingan pertama' : `${7 - n} pusingan lagi` });
      },
      warn: (msg) => { this.ui.toast(msg, 'warn', 2600); this.sfx.wrong(); },
      callout: (text, extra) => this.ui.callout(text, extra),
      invalid: (n) => {
        this.sfx.wrong();
        this.ui.toast(`✖ Pusingan tidak sah! Anda masuk ke dalam Hijr Ismail.`, 'warn', 4000);
        this.ui.callout(`Pusingan ke-${n} TIDAK SAH — Hijr Ismail adalah sebahagian daripada Kaabah.`, { sub: 'Kembali ke garisan Hajar Aswad dan ulang pusingan ini di LUAR Hijr Ismail.' }, 6);
      },
      ramal: (ok) => {
        const reason = this.female ? 'Berjalan biasa (wanita tidak ramal)' : 'Sunnah ramal';
        if (ok) { this.progress.awardBadge('b_ramal'); this.progress.addXPOnce(`ramal:${this.save.activeMission}`, 20, reason); }
        else this.ui.toast(this.female ? 'Tip: Wanita tidak disunatkan ramal — berjalan seperti biasa dengan tenang.' : 'Tip: Lelaki sunat ramal (berlari-lari anak) pada 3 pusingan pertama.');
      },
      done: (r) => {
        this.player.char.setIdtiba(false);
        this.world.tawafLine.visible = false;
        this.ui.sim(false);
        const st = this.save.stats;
        st.tawafCount++;
        if (!st.tawafBest || r.time < st.tawafBest) st.tawafBest = r.time;
        if (r.perfect) this.progress.awardBadge('b_tawaf');
        if (this.female) this.ui.callout('Alhamdulillah, tawaf 7 pusingan selesai! Seterusnya: solat sunat tawaf.', null, 6);
        else this.ui.callout('Alhamdulillah, tawaf 7 pusingan selesai! Tutup bahu kanan ketika solat sunat tawaf — idtiba\' disambung semula semasa sa\'ie.', null, 7);
        this.missions.completeObjective(this.tawafObjective, r.perfect ? 1 : 0.8);
        this.refreshObjective();
      },
    };
  }

  startSaie(o) {
    this.saieObjective = o;
    this.saie.start({ female: this.female });
    // Idtiba' is also sunnah during sa'ie (the sahih view in the Syafie school).
    if (!this.female) this.player.char.setIdtiba(true);
    this.ui.sim(true, { title: 'SA\'IE', count: 0, frac: 0, sub: 'Menuju Marwah ➜', time: 0 });
    this.ui.callout(`Mulakan sa\'ie dari Bukit Safa. Sunat menghadap Kaabah, bertakbir dan berdoa.${this.female ? '' : ' Bahu kanan dibuka semula (idtiba\').'}`, { arabic: ARABIC.baqarah158, sub: 'Safa → Marwah = 1 kali • 7 kali • berakhir di Marwah' }, 6);
  }

  _saieHooks() {
    return {
      progress: (legs, f, next) => this.ui.sim(true, { count: legs, frac: f, sub: next === 'marwah' ? 'Menuju Marwah ➜' : 'Menuju Safa ➜', time: this.saie.time }),
      leg: (n, hill) => {
        this.sfx.lap();
        this.player.char.gesture('doa', 1.6);
        this.ui.callout(`${n} kali selesai — tiba di ${hill}. Sunat menghadap Kaabah dan berdoa.`, { sub: `${7 - n} kali lagi` });
      },
      warn: (msg) => { this.ui.toast(msg, 'warn', 2600); this.sfx.wrong(); },
      callout: (text) => this.ui.callout(text, null, 3),
      done: (r) => {
        this.ui.sim(false);
        this.player.char.setIdtiba(false);
        const st = this.save.stats;
        st.saieCount++;
        if (!st.saieBest || r.time < st.saieBest) st.saieBest = r.time;
        this.progress.awardBadge('b_saie');
        if (r.green) this.progress.addXPOnce(`green:${this.save.activeMission}`, 15, this.female ? 'Berjalan biasa di zon lampu hijau' : 'Sunnah di zon lampu hijau');
        this.ui.callout('Alhamdulillah, sa\'ie 7 kali selesai di Marwah! Seterusnya: bertahallul.', null, 6);
        this.missions.completeObjective(this.saieObjective);
        this.refreshObjective();
      },
    };
  }

  // ------------------------------------------------------------ guidance
  guideTargets() {
    if (this.tawaf.active) return [];
    if (this.saie.active) return [this.saie.next === 'marwah' ? LAYOUT.marwah : LAYOUT.safa];
    return this.missions.currentTargets().map((id) => this.interaction.items.get(id)?.anchor.position).filter(Boolean);
  }

  // ------------------------------------------------------------ loop
  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  adaptResolution(dt) {
    const f = this.fps;
    f.acc += dt; f.frames++;
    if (f.acc < 2) return;
    const fps = f.frames / f.acc;
    f.acc = 0; f.frames = 0;
    if (fps < 38 && this.pixelRatio > 0.75) {
      f.low++;
      if (f.low >= 2) { this.pixelRatio = Math.max(0.75, this.pixelRatio - 0.25); this.renderer.setPixelRatio(this.pixelRatio); f.low = 0; }
    } else f.low = 0;
  }

  loop() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;
    const t = this.time;
    this.world.update(dt, t);
    this.ui.update(dt);

    if (this.state === 'menu') {
      // cinematic orbit around the Kaabah behind the menu
      const a = t * 0.08;
      this.camera.position.set(Math.sin(a) * 38, 16 + Math.sin(t * 0.2) * 2, Math.cos(a) * 38);
      this.camera.lookAt(0, 6, 0);
      this.world.followSun(new THREE.Vector3(0, 0, 0));
      for (const n of Object.values(this.npcs)) n.update(dt, new THREE.Vector3(999, 0, 999));
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const modal = this.ui.modal.isOpen;
    this.input.update();
    this.player.update(dt, this.input, this.rig.yaw, this.world);
    if (!modal && !document.hidden) this.save.stats.playTime += dt;
    const focus = this._focus || (this._focus = new THREE.Vector3());
    focus.set(this.player.position.x, this.player.position.y + 1.6, this.player.position.z);
    this.rig.update(dt, focus, this.input, this.world.cameraBlockers);
    this.world.followSun(this.player.position);
    for (const n of Object.values(this.npcs)) n.update(dt, this.player.position);

    if (!modal) { this.tawaf.update(dt, this.player); this.saie.update(dt, this.player); }

    const f = this.interaction.update(dt, t, this.player.position);
    if (!modal && !this.busy) this.ui.setPrompt(f ? this.promptFor(f.id) : null);

    // objective direction + minimap
    const targets = this.guideTargets();
    if (targets.length) {
      let best = targets[0], bd = Infinity;
      for (const p of targets) { const d = Math.hypot(p.x - this.player.position.x, p.z - this.player.position.z); if (d < bd) { bd = d; best = p; } }
      const dx = best.x - this.player.position.x, dz = best.z - this.player.position.z;
      const cy = Math.cos(this.rig.yaw), sy = Math.sin(this.rig.yaw);
      const sx = dx * cy - dz * sy, sz = dx * sy + dz * cy;
      this.ui.setObjectiveDirection(Math.atan2(sz, sx), bd);
    } else this.ui.setObjectiveDirection(-Math.PI / 2, null);
    if (this.save.settings.showMinimap && (this._mmT = (this._mmT || 0) + dt) > 0.066) { this._mmT = 0; this.ui.drawMinimap(this.player, this.rig.yaw, targets); }

    this.adaptResolution(dt);
    this.renderer.render(this.scene, this.camera);
  }
}

export { MISSIONS };
