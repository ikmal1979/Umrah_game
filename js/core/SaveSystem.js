// LocalStorage-backed save system. No login, no server.
const KEY = 'misiUmrah.save.v1';

export function defaultSave() {
  return {
    version: 1,
    name: '',
    kelas: '',              // kod kelas (pilihan), dipaparkan pada sijil & laporan
    gender: '',             // 'L' (lelaki) | 'P' (perempuan)
    xp: 0,
    activeMission: 'm1',
    missions: { m1: { unlocked: true, completed: false, step: 0, visited: {} } },
    xpAwarded: {},          // objectiveId/activityKey -> true (prevents XP farming on replay)
    badges: {},             // badgeId -> timestamp
    best: {},               // activityId -> best percentage
    stats: { correct: 0, answered: 0, playTime: 0, tawafBest: 0, saieBest: 0, m6Best: 0, tawafCount: 0, saieCount: 0 },
    explored: {},           // hotspot -> true
    settings: { quality: 'auto', sound: true, sensitivity: 1, showMinimap: true },
    player: null,           // {x, z, yaw}
    hair: 'normal',
    certificate: null,      // {date, xp, score}
  };
}

export const SaveSystem = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      const base = defaultSave();
      return { ...base, ...data, stats: { ...base.stats, ...data.stats }, settings: { ...base.settings, ...data.settings } };
    } catch (e) {
      console.warn('Save rosak, mula semula.', e);
      return null;
    }
  },
  save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { console.warn('Gagal menyimpan', e); return false; }
  },
  clear() { localStorage.removeItem(KEY); },
};
