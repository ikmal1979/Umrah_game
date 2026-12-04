import { MISSIONS, getMission } from '../data/missions.js';

// Tracks the active mission, sequential objectives, unlocks and completion.
export class MissionSystem {
  constructor(save, progress, ui, persist) {
    this.save = save; this.progress = progress; this.ui = ui; this.persist = persist;
    this.listeners = {};
    for (const m of MISSIONS) if (!this.save.missions[m.id]) this.save.missions[m.id] = { unlocked: m.num === 1, completed: false, step: 0, visited: {} };
  }

  on(evt, cb) { (this.listeners[evt] ||= []).push(cb); }
  emit(evt, ...a) { (this.listeners[evt] || []).forEach((cb) => cb(...a)); }

  get mission() { return getMission(this.save.activeMission) || MISSIONS[0]; }
  get state() { return this.save.missions[this.mission.id]; }
  isUnlocked(id) { return !!this.save.missions[id]?.unlocked; }
  isCompleted(id) { return !!this.save.missions[id]?.completed; }

  current() {
    const m = this.mission, s = this.state;
    return s.step < m.objectives.length ? m.objectives[s.step] : null;
  }

  /** Target ids the player should go to now. */
  currentTargets() {
    const o = this.current();
    if (!o) return [];
    if (o.type === 'visit') return o.targets.filter((t) => !this.state.visited[t.id]).map((t) => t.id);
    return [o.target];
  }

  /** Marker state for an interactable. */
  targetState(id) {
    if (this.currentTargets().includes(id)) return 'target';
    const m = this.mission, s = this.state;
    for (let i = 0; i < m.objectives.length; i++) {
      const o = m.objectives[i];
      const hits = o.type === 'visit' ? o.targets.some((t) => t.id === id) : o.target === id;
      if (!hits) continue;
      if (i < s.step || (o.type === 'visit' && s.visited[id])) {
        // only "done" if no later objective still needs this target
        const later = m.objectives.slice(Math.max(i + 1, s.step)).some((lo) => (lo.type === 'visit' ? lo.targets.some((t) => t.id === id) : lo.target === id));
        if (!later) return 'done';
      }
    }
    return 'none';
  }

  /** Index of a future objective in this mission that uses this target (for "ikut tertib" hints). */
  futureObjectiveFor(id) {
    const m = this.mission, s = this.state;
    for (let i = s.step + 1; i < m.objectives.length; i++) {
      const o = m.objectives[i];
      if (o.type === 'visit' ? o.targets.some((t) => t.id === id) : o.target === id) return o;
    }
    return null;
  }

  markVisited(targetId) {
    const o = this.current();
    if (!o || o.type !== 'visit') return;
    this.state.visited[targetId] = true;
    const left = o.targets.filter((t) => !this.state.visited[t.id]).length;
    this.progress.addXPOnce(`${o.id}:${targetId}`, 15, 'Kawasan diterokai');
    if (left === 0) this.completeObjective(o);
    else { this.ui.toast(`${o.targets.length - left}/${o.targets.length} — ${o.text}`); this.persist(); this.emit('changed'); }
  }

  completeObjective(o, xpScale = 1) {
    if (this.current() !== o) return;
    this.progress.addXPOnce(o.id, Math.round(o.xp * xpScale), 'Objektif selesai');
    this.state.step++;
    this.emit('objective', o);
    if (this.state.step >= this.mission.objectives.length) this.completeMission();
    this.persist();
    this.emit('changed');
  }

  completeMission() {
    const m = this.mission;
    const firstTime = !this.state.completed;
    this.state.completed = true;
    this.progress.awardBadge(m.badge);
    const next = MISSIONS.find((x) => x.num === m.num + 1);
    if (next && !this.save.missions[next.id].unlocked) this.save.missions[next.id].unlocked = true;
    this.persist();
    this.emit('missionComplete', m, next, firstTime);
  }

  startMission(id) {
    const m = getMission(id);
    if (!m || !this.isUnlocked(id)) return false;
    this.save.activeMission = id;
    const s = this.save.missions[id];
    if (s.completed || s.step >= m.objectives.length) { s.step = 0; s.visited = {}; }
    this.persist();
    this.emit('changed');
    return true;
  }

  restartMission(id) {
    const s = this.save.missions[id];
    s.step = 0; s.visited = {};
    this.save.activeMission = id;
    this.persist();
    this.emit('changed');
  }

  missionPct(id) {
    const m = getMission(id), s = this.save.missions[id];
    if (s.completed) return 100;
    return Math.round((s.step / m.objectives.length) * 100);
  }
}
