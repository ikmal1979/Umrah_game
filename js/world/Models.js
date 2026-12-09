// Procedural low-poly model builders.
// Shared by the browser (runtime fallback) and tools/build-models.mjs (bakes them into GLB files).
// Every builder merges its parts by material so each model costs only a few draw calls.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const KAABAH = { hw: 5.5, hd: 6, h: 13, doorX: -2.5 };
// Hijr Ismail wall: outer/inner radius and the angular size of each end opening.
export const HIJR = { R: 4.8, r: 4.15, gap: 0.62 };

function mat(name, color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...opts });
  m.name = name;
  return m;
}

export function makeMaterials() {
  return {
    kiswah: mat('Kiswah', 0x0e0e10, { roughness: 0.9 }),
    band: mat('KiswahBand', 0xc9a13b, { roughness: 0.35, metalness: 0.75 }),
    gold: mat('Gold', 0xd6aa3f, { roughness: 0.3, metalness: 0.85 }),
    marble: mat('Marble', 0xf3f1ec, { roughness: 0.35 }),
    stone: mat('Stone', 0xcfc6b5, { roughness: 0.8 }),
    silver: mat('Silver', 0xdfe3e8, { roughness: 0.25, metalness: 0.9 }),
    black: mat('BlackStone', 0x1b1511, { roughness: 0.4 }),
    glass: mat('Glass', 0xd8eef5, { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38 }),
    rock: mat('Rock', 0x9a8a74, { roughness: 0.95, flatShading: true }),
    window: mat('Window', 0x5b4a36, { roughness: 0.7 }),
  };
}

/** Collects transformed geometries per material, then merges into one mesh per material. */
class PartList {
  constructor() { this.map = new Map(); }
  add(geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(m);
    for (const key of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(key)) g.deleteAttribute(key);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!this.map.has(material)) this.map.set(material, []);
    this.map.get(material).push(g);
    return this;
  }
  build(name) {
    const group = new THREE.Group();
    group.name = name;
    for (const [material, geos] of this.map) {
      const merged = mergeVertices(mergeGeometries(geos, false));
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = `${name}_${material.name}`;
      group.add(mesh);
    }
    return group;
  }
}

export function buildKaabah(M = makeMaterials()) {
  const { hw, hd, h, doorX } = KAABAH;
  const p = new PartList();
  const box = (w, hh, d) => new THREE.BoxGeometry(w, hh, d);
  // Shazarwan (marble base)
  p.add(box(hw * 2 + 0.7, 0.5, hd * 2 + 0.7), M.stone, 0, 0.25, 0);
  // Body draped in kiswah
  p.add(box(hw * 2, h, hd * 2), M.kiswah, 0, 0.5 + h / 2, 0);
  // Gold band (hizam)
  p.add(box(hw * 2 + 0.08, 1.0, hd * 2 + 0.08), M.band, 0, 0.5 + h * 0.7, 0);
  // Ornament medallions under the band
  for (let i = -1; i <= 1; i++) {
    p.add(box(0.9, 1.1, 0.06), M.band, i * 3.2 + 0.6, 0.5 + h * 0.55, hd + 0.04);
    p.add(box(0.9, 1.1, 0.06), M.band, i * 3.2, 0.5 + h * 0.55, -hd - 0.04);
    p.add(box(0.06, 1.1, 0.9), M.band, hw + 0.04, 0.5 + h * 0.55, i * 3.4);
    p.add(box(0.06, 1.1, 0.9), M.band, -hw - 0.04, 0.5 + h * 0.55, i * 3.4);
  }
  // Door (on the +z face, near the Hajar Aswad corner)
  p.add(box(2.3, 4.0, 0.12), M.band, doorX, 2.7 + 2.0, hd + 0.05);
  p.add(box(1.8, 3.4, 0.16), M.gold, doorX, 2.7 + 2.0, hd + 0.08);
  p.add(box(0.08, 3.3, 0.2), M.band, doorX, 2.7 + 2.0, hd + 0.1);
  // Hajar Aswad in a silver frame at the (-x,+z) corner, facing outward diagonally
  p.add(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 20), M.silver, -hw - 0.12, 1.5, hd + 0.12, Math.PI / 2, 0, 0, 1, 1, 1.25);
  p.add(new THREE.CylinderGeometry(0.33, 0.33, 0.34, 16), M.black, -hw - 0.15, 1.5, hd + 0.15, Math.PI / 2, 0, 0, 1, 1, 1.25);
  // Hijr Ismail: a low semicircular marble wall on the +x face
  const shape = new THREE.Shape();
  // The wall stops short of the Kaabah on both sides, leaving the two real openings.
  const { R, r, gap } = HIJR;
  shape.absarc(0, 0, R, -Math.PI / 2 + gap, Math.PI / 2 - gap, false);
  shape.absarc(0, 0, r, Math.PI / 2 - gap, -Math.PI / 2 + gap, true);
  const hijr = new THREE.ExtrudeGeometry(shape, { depth: 1.3, bevelEnabled: false, curveSegments: 24 });
  p.add(hijr, M.marble, hw, 0, 0, -Math.PI / 2, 0, 0);
  // Mizab (gold rain spout) above Hijr Ismail
  p.add(box(1.4, 0.25, 0.35), M.gold, hw + 0.6, 0.5 + h - 0.3, 0);
  return p.build('Kaabah');
}

export function buildMaqam(M = makeMaterials()) {
  const p = new PartList();
  p.add(new THREE.CylinderGeometry(1.0, 1.1, 0.5, 8), M.marble, 0, 0.25, 0);
  p.add(new THREE.CylinderGeometry(0.62, 0.62, 1.7, 16, 1, true), M.glass, 0, 1.35, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    p.add(new THREE.BoxGeometry(0.07, 1.7, 0.07), M.gold, Math.cos(a) * 0.64, 1.35, Math.sin(a) * 0.64);
  }
  p.add(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16), M.gold, 0, 0.55, 0);
  p.add(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16), M.gold, 0, 2.2, 0);
  p.add(new THREE.SphereGeometry(0.64, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, 0, 2.25, 0);
  p.add(new THREE.CylinderGeometry(0.03, 0.08, 0.6, 8), M.gold, 0, 3.1, 0);
  p.add(new THREE.SphereGeometry(0.1, 8, 6), M.gold, 0, 3.45, 0);
  // the stone inside
  p.add(new THREE.BoxGeometry(0.45, 0.4, 0.45), M.rock, 0, 0.8, 0);
  return p.build('MaqamIbrahim');
}

export function buildMinaret(M = makeMaterials()) {
  const p = new PartList();
  p.add(new THREE.BoxGeometry(3.6, 10, 3.6), M.stone, 0, 5, 0);
  for (const s of [-1, 1]) {
    p.add(new THREE.BoxGeometry(0.6, 2.2, 0.05), M.window, s * 0.9, 6, 1.82);
    p.add(new THREE.BoxGeometry(0.05, 2.2, 0.6), M.window, 1.82, 6, s * 0.9);
  }
  p.add(new THREE.CylinderGeometry(1.25, 1.4, 14, 8), M.marble, 0, 17, 0);
  p.add(new THREE.CylinderGeometry(1.9, 1.6, 0.7, 8), M.stone, 0, 24.3, 0);
  p.add(new THREE.CylinderGeometry(1.0, 1.15, 9, 8), M.marble, 0, 29, 0);
  p.add(new THREE.CylinderGeometry(1.6, 1.3, 0.6, 8), M.stone, 0, 33.7, 0);
  p.add(new THREE.CylinderGeometry(0.8, 0.9, 4.5, 8), M.marble, 0, 36.2, 0);
  p.add(new THREE.ConeGeometry(0.95, 3.2, 8), M.gold, 0, 40, 0);
  p.add(new THREE.CylinderGeometry(0.06, 0.1, 2.2, 6), M.gold, 0, 42.6, 0);
  p.add(new THREE.SphereGeometry(0.22, 8, 6), M.gold, 0, 42.2, 0);
  p.add(new THREE.TorusGeometry(0.42, 0.08, 6, 16, Math.PI * 1.35), M.gold, 0, 44, 0, 0, 0, Math.PI * 0.82);
  return p.build('Minaret');
}

/** Rocky hill for Safa / Marwah — deterministic jitter so the GLB is reproducible. */
export function buildHill(M = makeMaterials(), seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const p = new PartList();
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const seen = new Map();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    if (!seen.has(key)) seen.set(key, 0.82 + rnd() * 0.32);
    v.multiplyScalar(seen.get(key));
    pos.setXYZ(i, v.x, Math.max(v.y, -0.15), v.z);
  }
  geo.computeVertexNormals();
  p.add(geo, M.rock, 0, 0.6, 0, 0, 0, 0, 4.2, 2.4, 3.4);
  p.add(geo, M.rock, 2.2, 0.3, 1.4, 0, 1.2, 0, 2.2, 1.4, 2.0);
  p.add(geo, M.rock, -2.4, 0.2, -1.0, 0, 2.1, 0, 2.0, 1.1, 1.8);
  // marble platform around the rocks
  p.add(new THREE.CylinderGeometry(6.2, 6.4, 0.3, 24), M.marble, 0, 0.15, 0);
  return p.build('Hill');
}

export const MODEL_BUILDERS = {
  kaabah: buildKaabah,
  maqam: buildMaqam,
  minaret: buildMinaret,
  hill: buildHill,
};
