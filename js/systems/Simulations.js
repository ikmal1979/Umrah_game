// Interactive ritual simulations driven by real player movement.
import { LAYOUT } from '../world/World.js';
import { KAABAH, HIJR } from '../world/Models.js';
import { ARABIC } from '../data/content.js';

const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Corner angles (atan2(z, x)) relative to the start line, measured in the tawaf direction.
function cornerProgress(x, z) { return ((LAYOUT.hajarAngle - Math.atan2(z, x)) % TAU + TAU) % TAU; }
const CORNERS = [
  { p: cornerProgress(-KAABAH.hw + 3, KAABAH.hd), text: 'Multazam & Pintu Kaabah — tempat mustajab berdoa' },
  { p: cornerProgress(KAABAH.hw, KAABAH.hd), text: 'Rukun Iraqi' },
  { p: cornerProgress(KAABAH.hw + 4, 0), text: 'Hijr Ismail — pastikan anda di LUARNYA' },
  { p: cornerProgress(KAABAH.hw, -KAABAH.hd), text: 'Rukun Syami' },
  { p: cornerProgress(-KAABAH.hw, -KAABAH.hd), text: 'Rukun Yamani — sunat menyentuh jika mampu', doa: true },
];

/**
 * Tawaf: 7 laps counter-clockwise (Kaabah on the left), starting & ending at the Hajar Aswad line.
 * Progress = accumulated signed angle around the Kaabah in the correct direction.
 */
export class TawafSim {
  constructor(hooks) { this.h = hooks; this.active = false; }

  /** opts.female: women do not perform ramal (walk normally instead). */
  start(player, opts = {}) {
    this.female = !!opts.female;
    this.inHijr = false; this.redo = false; this.faceT = 0; this.faceCD = 0; this.invalidLaps = 0;
    const a = Math.atan2(player.position.z, player.position.x);
    this.prev = a;
    this.progress = wrap(LAYOUT.hajarAngle - a);
    this.laps = 0;
    this.time = 0;
    this.wrongT = 0; this.perfect = true; this.warnCD = 0;
    this.lapRun = 0; this.lapMove = 0; this.ramalOK = true;
    this.cornerIdx = 0;
    this.active = true;
    this.lastLapFrac = this.progress / TAU;
  }

  stop() { this.active = false; }

  update(dt, player) {
    if (!this.active) return;
    this.time += dt;
    this.warnCD -= dt;
    const { x, z } = player.position;
    const a = Math.atan2(z, x);
    const d = wrap(a - this.prev);
    this.prev = a;
    const dist = Math.hypot(x, z);
    if (dist > LAYOUT.arcade - 3) {
      if (this.warnCD <= 0) { this.h.warn('Tawaf mesti di dalam Masjidil Haram. Kembali ke Mataf untuk meneruskan.'); this.warnCD = 3; }
      return;
    }
    this.progress += -d;
    const moving = player.speed > 1;
    this.faceCD -= dt;

    // Hijr Ismail is part of the Kaabah: a lap that passes through it is not valid.
    const hx = x - KAABAH.hw;
    const insideHijr = hx > -0.1 && Math.hypot(hx, z) < HIJR.r + 0.15;
    if (insideHijr && !this.inHijr) {
      // Cancel the current lap: the student must get back to the Hajar Aswad line
      // and walk a full lap again before it counts.
      const frac0 = this.progress / TAU - this.laps;
      if (frac0 > 0) this.progress = (this.laps + frac0 - 1) * TAU;
      this.perfect = false; this.invalidLaps++;
      this.cornerIdx = CORNERS.length;
      this.redo = true;
      this.h.invalid(this.laps + 1);
    }
    this.inHijr = insideHijr;
    if (this.redo && this.progress >= this.laps * TAU) {
      this.redo = false; this.cornerIdx = 0;
      this.h.callout(`Anda di garisan Hajar Aswad. Ulang pusingan ke-${this.laps + 1} — kali ini di LUAR Hijr Ismail.`, { arabic: ARABIC.istilam });
    }

    // Body orientation: while moving, the Kaabah must stay on the left — not in front or behind.
    if (moving && !insideHijr) {
      const nx = Math.max(-KAABAH.hw, Math.min(x, KAABAH.hw)) - x;
      const nz = Math.max(-KAABAH.hd, Math.min(z, KAABAH.hd)) - z;
      const nl = Math.hypot(nx, nz) || 1;
      const dot = (Math.sin(player.yaw) * nx + Math.cos(player.yaw) * nz) / nl;
      if (Math.abs(dot) > 0.8) this.faceT += dt; else this.faceT = Math.max(0, this.faceT - dt * 2);
      if (this.faceT > 0.6) {
        this.perfect = false;
        if (this.faceCD <= 0) {
          this.h.warn(dot > 0 ? 'Jangan MENGHADAP Kaabah ketika bergerak dalam tawaf — Kaabah mesti di sebelah KIRI badan.' : 'Jangan MEMBELAKANGI Kaabah ketika tawaf — Kaabah mesti di sebelah KIRI badan.');
          this.faceCD = 3;
        }
      }
    } else this.faceT = Math.max(0, this.faceT - dt);
    if (moving && -d < -0.0004) this.wrongT += dt; else this.wrongT = Math.max(0, this.wrongT - dt * 2);
    if (this.wrongT > 0.5) {
      this.perfect = false;
      if (this.warnCD <= 0) { this.h.warn('Arah salah! Kaabah mesti berada di sebelah KIRI anda (arah lawan jam).'); this.warnCD = 2.5; }
    }
    // ramal tracking for first 3 laps
    if (this.laps < 3 && moving) { this.lapMove += dt; if (player.running) this.lapRun += dt; }

    const frac = (this.progress / TAU) - this.laps;
    // corner callouts
    if (this.progress > 0 && this.cornerIdx < CORNERS.length && frac * TAU >= CORNERS[this.cornerIdx].p) {
      const c = CORNERS[this.cornerIdx];
      this.h.callout(c.text, c.doa ? { arabic: ARABIC.rabbana, sub: 'Doa sunat antara Rukun Yamani dan Hajar Aswad' } : null);
      this.cornerIdx++;
    }
    const lapsNow = Math.floor(this.progress / TAU);
    if (lapsNow > this.laps) {
      this.laps = lapsNow;
      this.cornerIdx = 0;
      if (this.laps === 3) {
        const ratio = this.lapMove > 0 ? this.lapRun / this.lapMove : 0;
        // Men: sunnah ramal. Women: no ramal — walk normally.
        this.ramalOK = this.female ? ratio < 0.3 : ratio > 0.55;
        this.h.ramal(this.ramalOK);
      }
      if (this.laps >= 7) { this.active = false; this.h.done({ time: this.time, perfect: this.perfect, ramal: this.ramalOK, invalidLaps: this.invalidLaps }); return; }
      this.h.lap(this.laps);
    }
    this.h.progress(this.laps, Math.max(0, frac));
  }
}

/** Sa'ie: 7 legs between Safa and Marwah, starting at Safa and ending at Marwah. */
export class SaieSim {
  constructor(hooks) { this.h = hooks; this.active = false; }
  start(opts = {}) { this.female = !!opts.female; this.legs = 0; this.next = 'marwah'; this.time = 0; this.active = true; this.greenHint = -1; this.warnCD = 0; this.greenRun = 0; this.greenTime = 0; }
  stop() { this.active = false; }

  update(dt, player) {
    if (!this.active) return;
    this.time += dt; this.warnCD -= dt;
    const { x, z } = player.position;
    const M = LAYOUT.masa;
    if (x > M.maxX + 0.5) {
      if (this.warnCD <= 0) { this.h.warn('Sa\'ie mesti dilakukan di Mas\'a (antara Safa dan Marwah). Kembali ke laluan sa\'ie.'); this.warnCD = 3; }
      return;
    }
    const [g0, g1] = LAYOUT.greenLights;
    if (z > g0 && z < g1) {
      if (this.greenHint !== this.legs) { this.greenHint = this.legs; this.h.callout(this.female ? 'Zon Lampu Hijau — lelaki berlari-lari anak; wanita berjalan seperti biasa' : 'Zon Lampu Hijau — sunat bagi lelaki berlari-lari anak'); }
      if (player.speed > 1) this.greenTime += dt;
      if (player.running) this.greenRun += dt;
    }
    if (this.next === 'marwah' && z > LAYOUT.marwahZoneZ) { this.legs++; this.next = 'safa'; this.arrive('Marwah'); }
    else if (this.next === 'safa' && z < LAYOUT.safaZoneZ) { this.legs++; this.next = 'marwah'; this.arrive('Safa'); }
    if (!this.active) return;
    const span = LAYOUT.marwahZoneZ - LAYOUT.safaZoneZ;
    const f = this.next === 'marwah' ? (z - LAYOUT.safaZoneZ) / span : (LAYOUT.marwahZoneZ - z) / span;
    this.h.progress(this.legs, Math.max(0, Math.min(1, f)), this.next);
  }

  arrive(hill) {
    if (this.legs >= 7) {
      this.active = false;
      const ratio = this.greenTime > 0 ? this.greenRun / this.greenTime : 0;
      this.h.done({ time: this.time, green: this.female ? ratio < 0.3 : this.greenRun > 1 });
      return;
    }
    this.h.leg(this.legs, hill);
  }
}
