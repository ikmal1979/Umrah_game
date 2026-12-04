import { BADGES, LEVELS } from '../data/content.js';

// XP, levels, badges and learning statistics.
export class ProgressSystem {
  constructor(save, ui, sfx, persist) {
    this.save = save; this.ui = ui; this.sfx = sfx; this.persist = persist;
  }

  levelInfo(xp = this.save.xp) {
    let idx = 0;
    for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) idx = i;
    const cur = LEVELS[idx], next = LEVELS[idx + 1];
    const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
    return { level: idx + 1, title: cur.title, xp, next: next ? next.xp : null, pct };
  }

  addXP(amount, reason = '') {
    if (amount <= 0) return;
    const before = this.levelInfo().level;
    this.save.xp += Math.round(amount);
    this.ui.toastXP(Math.round(amount), reason);
    this.sfx.xp();
    const after = this.levelInfo();
    if (after.level > before) {
      this.ui.toast(`⬆️ Naik Tahap ${after.level}: ${after.title}!`, 'level');
      this.sfx.badge();
    }
    this.ui.updateHUD();
    this.persist();
  }

  /** XP awarded only once per key (no farming on replays). */
  addXPOnce(key, amount, reason) {
    if (this.save.xpAwarded[key]) return false;
    this.save.xpAwarded[key] = true;
    this.addXP(amount, reason);
    return true;
  }

  awardBadge(id) {
    if (this.save.badges[id]) return false;
    const b = BADGES.find((x) => x.id === id);
    if (!b) return false;
    this.save.badges[id] = Date.now();
    this.ui.badgePopup(b);
    this.sfx.badge();
    this.persist();
    return true;
  }

  recordAnswer(correct) {
    this.save.stats.answered++;
    if (correct) this.save.stats.correct++;
    if (this.save.stats.correct >= 50) this.awardBadge('b_scholar');
  }

  recordBest(activityId, pct) {
    const prev = this.save.best[activityId] ?? -1;
    if (pct > prev) this.save.best[activityId] = pct;
    if (pct >= 100) this.awardBadge('b_perfect');
  }
}
