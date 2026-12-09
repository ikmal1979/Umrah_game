import * as THREE from 'three';
import { BlockyCharacter, SKIN, makeNameTag } from './BlockyCharacter.js';

export const NPC_DEFS = {
  ustaz_amin: { name: 'Ustaz Amin', role: 'Pembimbing Umrah', look: { skin: SKIN.medium, outfit: 'jubah', color: '#ffffff', headwear: 'kopiah', beard: '#2a2420', hair: '#2a2420' } },
  ustaz_hakim: { name: 'Ustaz Hakim', role: 'Mutawwif', look: { skin: SKIN.tan, outfit: 'jubah', color: '#f4efe3', headwear: 'serban', beard: '#1e1a18', hair: '#1e1a18' } },
  ustazah_aisyah: { name: 'Ustazah Aisyah', role: 'Pembimbing Ibadah', look: { skin: SKIN.light, outfit: 'dress', color: '#1f3a68', accent: '#f4f1ea', headwear: 'hijab', female: true } },
  ustaz_zaid: { name: 'Ustaz Zaid', role: 'Pegawai Miqat', look: { skin: SKIN.medium, outfit: 'jubah', color: '#e9eef5', headwear: 'kopiah', beard: '#3a2a20', hair: '#3a2a20' } },
  pakcik_hamid: { name: 'Pak Cik Hamid', role: 'Jemaah', look: { skin: SKIN.tan, outfit: 'ihram', hair: '#d8d8d8', beard: '#e6e6e6' } },
  jemaah_1: { name: 'Abang Faris', role: 'Jemaah', look: { skin: SKIN.medium, outfit: 'ihram', hair: '#1b1410' } },
  jemaah_2: { name: 'Kak Nurul', role: 'Jemaah', look: { skin: SKIN.light, outfit: 'dress', color: '#f6f6f2', accent: '#ffffff', headwear: 'hijab', female: true } },
  kak_salmah: { name: 'Kak Salmah', role: 'Jemaah Wanita', look: { skin: SKIN.medium, outfit: 'dress', color: '#efe9dd', accent: '#6b4f7a', headwear: 'hijab', female: true } },
  jemaah_3: { name: 'Adik Danial', role: 'Jemaah', look: { skin: SKIN.dark, outfit: 'ihram', hair: '#120d0a', scale: 0.85 } },
  barber: { name: 'Encik Rahman', role: 'Tukang Gunting', look: { skin: SKIN.medium, outfit: 'casual', color: '#ffffff', accent: '#1f3a68', hair: '#2a1f18', headwear: 'kopiah' } },
};

export class NPC {
  constructor(id, scene, spot) {
    const def = NPC_DEFS[id];
    this.id = id; this.def = def;
    this.char = new BlockyCharacter(def.look);
    this.object = this.char.root;
    this.object.position.set(spot.x, 0, spot.z);
    this.homeYaw = Math.atan2(spot.look[0] - spot.x, spot.look[1] - spot.z);
    this.yaw = this.homeYaw;
    this.object.rotation.y = this.yaw;
    const tag = makeNameTag(def.name, def.role);
    tag.position.y = this.char.height * (def.look.scale || 1) + 0.55;
    tag.scale.multiplyScalar(1 / (def.look.scale || 1));
    this.object.add(tag);
    this.tag = tag;
    scene.add(this.object);
    this.talkTimer = 0;
  }

  get position() { return this.object.position; }

  update(dt, playerPos) {
    const dx = playerPos.x - this.position.x, dz = playerPos.z - this.position.z;
    const near = dx * dx + dz * dz < 36;
    const want = near ? Math.atan2(dx, dz) : this.homeYaw;
    let diff = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
    this.yaw += diff * Math.min(1, dt * 4);
    this.object.rotation.y = this.yaw;
    if (this.talkTimer > 0) this.talkTimer -= dt;
    this.char.animate(dt, 0, false);
  }

  talk() { this.char.gesture('talk', 2.0); }
  wave() { this.char.gesture('wave', 1.4); }
}
