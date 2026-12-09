// Builds the playable environment: Masjidil Haram (mataf + arcade + minarets),
// the Mas'a corridor with Safa & Marwah, and the preparation / miqat plaza.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Colliders } from './Colliders.js';
import { KAABAH, HIJR, MODEL_BUILDERS, makeMaterials } from './Models.js';

// ---------- layout constants (metres; Kaabah centre = origin) ----------
export const LAYOUT = {
  arcade: 44,                       // inner edge of the arcade square
  arcadeDepth: 12,
  gateS: 6,                         // half-width of the south gate (x)
  gateW: 5,                         // half-width of the west passage (z)
  masa: { minX: -72, maxX: -56, minZ: -46, maxZ: 56 },
  safa: new THREE.Vector3(-64, 0, -40),
  marwah: new THREE.Vector3(-64, 0, 50),
  safaZoneZ: -33, marwahZoneZ: 43,
  greenLights: [6, 20],
  plaza: { minX: -36, maxX: 36, minZ: 52, maxZ: 94 },
  spawn: { x: 0, z: 87, yaw: 0 },
  mataf: { x: 0, z: 34, yaw: 0 },
  hajarAngle: Math.atan2(KAABAH.hd, -KAABAH.hw), // angle (atan2(z,x)) of the Hajar Aswad corner
};

// ---------- helpers ----------
function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4;
  return t;
}

function seeded(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function marbleTexture(base = '#f5f3ee', tiles = 4, repeat = [1, 1], vein = 'rgba(120,120,130,0.10)') {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const r = seeded(11);
    g.strokeStyle = vein; g.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(90,90,100,0.16)'; g.lineWidth = 2;
    const s = w / tiles;
    for (let i = 0; i <= tiles; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  }, repeat);
}

function textPanelTexture(lines, opts = {}) {
  const { w = 512, h = 256, bg = '#0b1f45', fg = '#ffffff', accent = '#e8b84a', border = true } = opts;
  return canvasTexture(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = accent; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln, i) => {
      const y = h / 2 + (i - (n - 1) / 2) * (h / (n + 1.2));
      g.fillStyle = ln.color || (i === 0 ? accent : fg);
      g.font = `${ln.bold === false ? '' : 'bold '}${ln.size || 40}px ${ln.font || 'system-ui, sans-serif'}`;
      g.fillText(ln.text, w / 2, y);
    });
  });
}

class PartMerger {
  constructor() { this.map = new Map(); }
  add(geo, mat, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(g);
  }
  addTo(parent, { cast = false, receive = true } = {}) {
    const meshes = [];
    for (const [mat, geos] of this.map) {
      const mesh = new THREE.Mesh(mergeGeometries(geos, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = receive;
      parent.add(mesh); meshes.push(mesh);
    }
    return meshes;
  }
}

// =====================================================================
export class World {
  constructor(scene, quality) {
    this.scene = scene;
    this.quality = quality;
    this.colliders = new Colliders();
    this.cameraBlockers = [];
    this.anchors = {};          // interactable anchors: id -> { position, radius, meshes, height, label }
    this.npcSpots = {};
    this.animated = [];          // objects with update(dt, t)
    this.root = new THREE.Group();
    scene.add(this.root);
    this.mats = {
      marble: new THREE.MeshStandardMaterial({ map: marbleTexture('#f6f4ef', 4, [11, 11]), roughness: 0.32 }),
      plaza: new THREE.MeshStandardMaterial({ map: marbleTexture('#e7e3da', 4, [9, 5], 'rgba(120,110,100,0.08)'), roughness: 0.55 }),
      masaFloor: new THREE.MeshStandardMaterial({ map: marbleTexture('#f3f1ec', 2, [4, 26]), roughness: 0.35 }),
      sand: new THREE.MeshLambertMaterial({ color: 0xd9c7a3 }),
      stone: new THREE.MeshLambertMaterial({ color: 0xd8cdb8 }),
      stoneDark: new THREE.MeshLambertMaterial({ color: 0x9e8f78 }),
      wallInner: new THREE.MeshLambertMaterial({ color: 0x7d6e5c }),
      column: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.4 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd6aa3f, roughness: 0.3, metalness: 0.85 }),
      navy: new THREE.MeshStandardMaterial({ color: 0x0b1f45, roughness: 0.6 }),
      green: new THREE.MeshBasicMaterial({ color: 0x35ff7a }),
      wood: new THREE.MeshLambertMaterial({ color: 0x8a5a35 }),
      palmLeaf: new THREE.MeshLambertMaterial({ color: 0x4f8a3c }),
      white: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    };
  }

  async build(onProgress = () => {}) {
    this._sky();
    this._lights();
    onProgress(0.1, 'Menyediakan cahaya & langit...');
    this._ground();
    onProgress(0.2, 'Memuatkan model 3D (GLB)...');
    const models = await this._loadModels((p) => onProgress(0.2 + p * 0.4, 'Memuatkan model 3D (GLB)...'));
    onProgress(0.6, 'Membina Masjidil Haram...');
    this._kaabah(models.kaabah);
    this._maqam(models.maqam);
    this._arcade();
    this._minarets(models.minaret);
    onProgress(0.75, 'Membina Mas\'a (Safa - Marwah)...');
    this._masa(models.hill);
    onProgress(0.85, 'Membina Dataran Persediaan & Zon Miqat...');
    this._plaza();
    this._props();
    this._city();
    this._crowd();
    this._tawafGuide();
    onProgress(1, 'Siap!');
  }

  // ---------------------------------------------------------------- sky & light
  _sky() {
    const geo = new THREE.SphereGeometry(600, 24, 12);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x2f6fb8) }, mid: { value: new THREE.Color(0x9fc7ea) }, bottom: { value: new THREE.Color(0xf6dcae) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.12 ? mix(mid, top, smoothstep(0.12, 0.7, h)) : mix(bottom, mid, smoothstep(-0.05, 0.12, h)); gl_FragColor = vec4(c, 1.0); }',
    });
    const sky = new THREE.Mesh(geo, mat);
    sky.renderOrder = -1;
    this.sky = sky;
    this.scene.add(sky);
    this.scene.fog = new THREE.Fog(0xe9dcc4, 140, 480);
    this.scene.background = new THREE.Color(0xe9dcc4);
  }

  _lights() {
    const hemi = new THREE.HemisphereLight(0xcfe3ff, 0xd9c3a0, 1.25);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0d2, 2.4);
    sun.position.set(35, 60, 30);
    const q = this.quality;
    sun.castShadow = q.shadows;
    if (q.shadows) {
      sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
      const s = 34;
      Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 5, far: 160 });
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.03;
    }
    this.scene.add(sun, sun.target);
    this.sun = sun;
    this.sunOffset = sun.position.clone();
  }

  followSun(target) {
    this.sun.position.copy(target).add(this.sunOffset);
    this.sun.target.position.copy(target);
    this.sky.position.copy(target);
  }

  // ---------------------------------------------------------------- ground
  _ground() {
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), this.mats.sand);
    sand.rotation.x = -Math.PI / 2; sand.position.y = -0.02; sand.receiveShadow = true;
    this.root.add(sand);
    const A = LAYOUT.arcade;
    const mataf = new THREE.Mesh(new THREE.PlaneGeometry(A * 2, A * 2), this.mats.marble);
    mataf.rotation.x = -Math.PI / 2; mataf.receiveShadow = true;
    this.root.add(mataf);
    const P = LAYOUT.plaza;
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(P.maxX - P.minX + 8, P.maxZ - P.minZ + 12), this.mats.plaza);
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.005, (P.minZ + P.maxZ) / 2 - 2); plaza.receiveShadow = true;
    this.root.add(plaza);
    // gate floors
    const gate = new THREE.Mesh(new THREE.PlaneGeometry(LAYOUT.gateS * 2, 14), this.mats.marble);
    gate.rotation.x = -Math.PI / 2; gate.position.set(0, 0.006, A + 6); this.root.add(gate);
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(16, LAYOUT.gateW * 2), this.mats.marble);
    wp.rotation.x = -Math.PI / 2; wp.position.set(-A - 6, 0.006, 0); this.root.add(wp);
  }

  // ---------------------------------------------------------------- models
  async _loadModels(onP) {
    const loader = new GLTFLoader();
    const names = Object.keys(MODEL_BUILDERS);
    const out = {};
    let done = 0;
    await Promise.all(names.map(async (name) => {
      try {
        const gltf = await loader.loadAsync(`assets/models/${name}.glb`);
        out[name] = gltf.scene;
      } catch (e) {
        console.warn(`GLB ${name} gagal dimuat, guna model prosedural.`, e);
        out[name] = MODEL_BUILDERS[name](makeMaterials());
      }
      onP(++done / names.length);
    }));
    return out;
  }

  _kaabah(model) {
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const n = o.material.name;
      if (n === 'Kiswah') {
        o.material.map = canvasTexture(256, 256, (g, w, h) => {
          g.fillStyle = '#111114'; g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 3;
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
            g.beginPath(); g.arc(i * 32 + 16, j * 32 + 16, 11, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(i * 32, j * 32 + 16); g.lineTo(i * 32 + 32, j * 32 + 16); g.stroke();
          }
        }, [3, 3]);
        o.material.color.set(0xffffff);
      }
      if (n === 'KiswahBand') {
        o.material.map = canvasTexture(256, 64, (g, w, h) => {
          g.fillStyle = '#16120c'; g.fillRect(0, 0, w, h);
          g.strokeStyle = '#e5bd57'; g.lineWidth = 4; g.strokeRect(3, 4, w - 6, h - 8);
          g.lineWidth = 3;
          for (let x = 12; x < w; x += 24) {
            g.beginPath(); g.moveTo(x, 14); g.bezierCurveTo(x + 10, 24, x - 6, 40, x + 8, 50); g.stroke();
            g.beginPath(); g.arc(x + 4, 32, 5, 0, Math.PI * 2); g.stroke();
          }
        }, [10, 1]);
        o.material.color.set(0xffffff); o.material.metalness = 0.5;
      }
      if (n === 'Kiswah' || n === 'KiswahBand') this.cameraBlockers.push(o);
    });
    this.root.add(model);
    this.kaabah = model;
    const { hw, hd } = KAABAH;
    this.colliders.box(-hw - 0.35, hw + 0.35, -hd - 0.35, hd + 0.35);
    // Hijr Ismail: only the low wall blocks; players CAN walk in through the openings
    // (the tawaf simulation then cancels that lap — a deliberate teaching moment).
    const mid = (HIJR.R + HIJR.r) / 2, half = (HIJR.R - HIJR.r) / 2;
    const a0 = -Math.PI / 2 + HIJR.gap, a1 = Math.PI / 2 - HIJR.gap;
    const n = Math.ceil(((a1 - a0) * mid) / 0.4);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      this.colliders.circle(hw + Math.cos(a) * mid, -Math.sin(a) * mid, half + 0.04);
    }
    this.anchors.kaabah = { position: new THREE.Vector3(0, 0, 0), radius: 10.5, meshes: [model], height: 15.5, label: 'Kaabah' };
    // Hotspots around the Kaabah
    const hs = (id, x, z, label, r = 2.2, h = 3.2) => { this.anchors[id] = { position: new THREE.Vector3(x, 0, z), radius: r, meshes: [], height: h, label }; };
    hs('hs_hajar', -hw - 1.3, hd + 1.3, 'Hajar Aswad', 2.3);
    hs('hs_multazam', -4.2, hd + 1.7, 'Multazam', 1.9);
    hs('hs_hijr', hw + 6.3, 0, 'Hijr Ismail', 2.6, 2.6);
    hs('hs_yamani', -hw - 1.3, -hd - 1.3, 'Rukun Yamani', 2.4);
    // green start-line lamp on the arcade wall in line with Hajar Aswad
    const a = LAYOUT.hajarAngle;
    const t = (LAYOUT.arcade - 0.3) / Math.sin(a);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.3), this.mats.green);
    lamp.position.set(Math.cos(a) * t, 9.5, LAYOUT.arcade - 0.2);
    this.root.add(lamp);
  }

  _maqam(model) {
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const p = new THREE.Vector3(KAABAH.doorX, 0, KAABAH.hd + 10);
    model.position.copy(p);
    this.root.add(model);
    this.colliders.circle(p.x, p.z, 1.15);
    this.anchors.hs_maqam = { position: p.clone(), radius: 3.2, meshes: [model], height: 4.4, label: 'Maqam Ibrahim' };
  }

  // ---------------------------------------------------------------- arcade
  _arcade() {
    const A = LAYOUT.arcade, D = LAYOUT.arcadeDepth;
    const colPos = [];   // {x,z,y,h,ry}
    const sides = [
      { axis: 'x', fixed: -A, rot: 0, skip: () => false },                        // north (z = -A)
      { axis: 'x', fixed: A, rot: 0, skip: (v) => Math.abs(v) < LAYOUT.gateS + 1 }, // south (z = +A) - gate
      { axis: 'z', fixed: A, rot: Math.PI / 2, skip: () => false },               // east (x = +A)
      { axis: 'z', fixed: -A, rot: Math.PI / 2, skip: (v) => Math.abs(v) < LAYOUT.gateW + 1 }, // west - passage
    ];
    const step = 4;
    for (const s of sides) {
      for (let v = -A + 2; v <= A - 2 + 0.01; v += step) {
        if (s.skip(v)) continue;
        const x = s.axis === 'x' ? v : s.fixed;
        const z = s.axis === 'x' ? s.fixed : v;
        colPos.push({ x, z, ry: s.rot, floor: 0 }, { x, z, ry: s.rot, floor: 1 });
      }
    }
    // instanced columns
    const colGeo = new THREE.CylinderGeometry(0.42, 0.5, 1, 8);
    const cols = new THREE.InstancedMesh(colGeo, this.mats.column, colPos.length);
    const archGeo = new THREE.TorusGeometry(1.75, 0.24, 5, 12, Math.PI);
    const arches = new THREE.InstancedMesh(archGeo, this.mats.column, colPos.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    colPos.forEach((c, i) => {
      const h = c.floor === 0 ? 5.6 : 4.6;
      const y0 = c.floor === 0 ? 0 : 7.0;
      m4.compose(pv.set(c.x, y0 + h / 2, c.z), q.identity(), sc.set(1, h, 1));
      cols.setMatrixAt(i, m4);
      // arch spans to the next column (+2 along the side axis)
      const ax = c.ry === 0 ? c.x + 2 : c.x;
      const az = c.ry === 0 ? c.z : c.z + 2;
      q.setFromEuler(new THREE.Euler(0, c.ry, 0));
      m4.compose(pv.set(ax, y0 + h, az), q, sc.set(1, 1, 1));
      arches.setMatrixAt(i, m4);
    });
    cols.castShadow = this.quality.shadows; cols.receiveShadow = true;
    arches.receiveShadow = true;
    this.root.add(cols, arches);

    // building masses (merged)
    const mg = new PartMerger();
    const box = new THREE.BoxGeometry(1, 1, 1);
    const addBlock = (minX, maxX, minZ, maxZ, collide = true) => {
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, w = maxX - minX, d = maxZ - minZ;
      // dark interior wall set back behind the columns
      mg.add(box, this.mats.wallInner, cx, 6, cz, 0, w, 12, d);
      if (collide) this.colliders.box(minX, maxX, minZ, maxZ);
    };
    const inset = 1.6;  // interior wall begins this far behind column line
    // the visual block is inset; the collider sits at the column line
    const blocks = [
      [-A - D, A + D, -A - D, -A],                   // north
      [A, A + D, -A - D, A + D],                     // east
      [-A - D, -LAYOUT.gateS, A, A + 8],             // south-west
      [LAYOUT.gateS, A + D, A, A + 8],               // south-east
      [-A - D, -A, -A - D, -LAYOUT.gateW],           // west-north
      [-A - D, -A, LAYOUT.gateW, A + D],             // west-south
    ];
    for (const [minX, maxX, minZ, maxZ] of blocks) {
      const v = { minX, maxX, minZ, maxZ };
      // visual inset toward the outside
      if (maxZ === -A) v.maxZ -= inset; if (minX === A) v.minX += inset;
      if (minZ === A) v.minZ += inset; if (maxX === -A) v.maxX -= inset;
      addBlock(v.minX, v.maxX, v.minZ, v.maxZ, false);
      this.colliders.box(minX, maxX, minZ, maxZ);
    }
    // continuous beams, floor slab between storeys and roof parapet along the column line
    const beam = (x, z, w, d, y, h, mat = this.mats.stone) => mg.add(box, mat, x, y, z, 0, w, h, d);
    const L = A * 2;
    // north
    beam(0, -A - 0.6, L + 2, 2.2, 6.3, 1.4); beam(0, -A - 0.6, L + 2, 2.2, 12.3, 1.6);
    // east
    beam(A + 0.6, 0, 2.2, L + 2, 6.3, 1.4); beam(A + 0.6, 0, 2.2, L + 2, 12.3, 1.6);
    // south (split at gate)
    const sw = A - LAYOUT.gateS;
    beam(-(LAYOUT.gateS + sw / 2), A + 0.6, sw, 2.2, 6.3, 1.4); beam(-(LAYOUT.gateS + sw / 2), A + 0.6, sw, 2.2, 12.3, 1.6);
    beam(LAYOUT.gateS + sw / 2, A + 0.6, sw, 2.2, 6.3, 1.4); beam(LAYOUT.gateS + sw / 2, A + 0.6, sw, 2.2, 12.3, 1.6);
    // west (split at passage)
    const ww = A - LAYOUT.gateW;
    beam(-A - 0.6, -(LAYOUT.gateW + ww / 2), 2.2, ww, 6.3, 1.4); beam(-A - 0.6, -(LAYOUT.gateW + ww / 2), 2.2, ww, 12.3, 1.6);
    beam(-A - 0.6, LAYOUT.gateW + ww / 2, 2.2, ww, 6.3, 1.4); beam(-A - 0.6, LAYOUT.gateW + ww / 2, 2.2, ww, 12.3, 1.6);
    // roof slabs
    beam(0, -A - D / 2, L + D * 2, D, 13.2, 0.6, this.mats.stoneDark);
    beam(A + D / 2, 0, D, L, 13.2, 0.6, this.mats.stoneDark);
    beam(-A - D / 2, 0, D, L, 13.2, 0.6, this.mats.stoneDark);
    beam(0, A + 4, L + D * 2, 8, 13.2, 0.6, this.mats.stoneDark);

    // South gate: tall pylons + gold sign
    for (const s of [-1, 1]) mg.add(box, this.mats.stone, s * (LAYOUT.gateS + 1), 8, A + 4, 0, 2, 16, 8);
    mg.add(box, this.mats.stone, 0, 15, A + 4, 0, LAYOUT.gateS * 2 + 4, 2.4, 8);
    // West passage: walls & ceiling
    mg.add(box, this.mats.stone, -A - 6, 9.5, 0, 0, 12.6, 7, LAYOUT.gateW * 2 + 0.2);
    const meshes = mg.addTo(this.root, { cast: false, receive: true });
    this.cameraBlockers.push(...meshes);

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 2),
      new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'المسجد الحرام', size: 64, font: 'serif' }, { text: 'MASJIDIL HARAM', size: 44 }], { w: 1024, h: 205 }) }));
    sign.position.set(0, 15, A + 8.05); this.root.add(sign);
    const sign2 = sign.clone(); sign2.rotation.y = Math.PI; sign2.position.z = A - 0.05; this.root.add(sign2);
    const toMasa = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.8),
      new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'المسعى', size: 60, font: 'serif' }, { text: 'KE MAS\'A (SAFA ↔ MARWAH)', size: 40 }], { w: 1024, h: 205 }) }));
    toMasa.position.set(-A + 0.05, 7.6, 0); toMasa.rotation.y = Math.PI / 2; this.root.add(toMasa);
  }

  _minarets(model) {
    model.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const A = LAYOUT.arcade, D = LAYOUT.arcadeDepth;
    const spots = [[-A - D + 2, -A - D + 2], [A + D - 2, -A - D + 2], [A + D - 2, A + D - 2], [-A - D + 2, A + D - 4],
      [-LAYOUT.gateS - 3.5, A + 6], [LAYOUT.gateS + 3.5, A + 6]];
    for (const [x, z] of spots) {
      const m = model.clone();
      m.position.set(x, 0, z);
      this.root.add(m);
    }
  }

  // ---------------------------------------------------------------- Mas'a
  _masa(hill) {
    const M = LAYOUT.masa;
    const cx = (M.minX + M.maxX) / 2, len = M.maxZ - M.minZ, cz = (M.minZ + M.maxZ) / 2, w = M.maxX - M.minX;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, len), this.mats.masaFloor);
    floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0.004, cz); floor.receiveShadow = true;
    this.root.add(floor);
    // centre divider rail (two lanes, as in the real Mas'a)
    const mg = new PartMerger();
    const box = new THREE.BoxGeometry(1, 1, 1);
    for (const seg of [[M.minZ + 12, -8], [8, M.maxZ - 12]]) {
      const l = seg[1] - seg[0];
      mg.add(box, this.mats.stoneDark, cx, 0.45, seg[0] + l / 2, 0, 0.35, 0.9, l);
    }
    // outer wall, inner wall above passage, end walls
    mg.add(box, this.mats.stone, M.minX - 2, 7, cz, 0, 4, 14, len + 8);
    mg.add(box, this.mats.stone, cx, 7, M.minZ - 3, 0, w + 8, 14, 6);
    mg.add(box, this.mats.stone, cx, 7, M.maxZ + 2, 0, w + 8, 14, 4);
    // ceiling strips along both walls (open skylight in the middle)
    mg.add(box, this.mats.stoneDark, M.minX + 2.5, 10.5, cz, 0, 5, 0.6, len);
    mg.add(box, this.mats.stoneDark, M.maxX - 2.5, 10.5, cz, 0, 5, 0.6, len);
    // inner wall (the mosque side), except the passage
    mg.add(box, this.mats.stone, M.maxX + 0.5, 7, (M.minZ - 6 + -LAYOUT.gateW) / 2, 0, 1, 14, -LAYOUT.gateW - (M.minZ - 6));
    mg.add(box, this.mats.stone, M.maxX + 0.5, 7, (LAYOUT.gateW + M.maxZ + 4) / 2, 0, 1, 14, M.maxZ + 4 - LAYOUT.gateW);
    const meshes = mg.addTo(this.root);
    this.cameraBlockers.push(...meshes);
    this.colliders.box(M.minX - 4, M.minX, M.minZ - 8, M.maxZ + 6);
    this.colliders.box(M.minX - 4, M.maxX + 2, M.minZ - 8, M.minZ);
    this.colliders.box(M.minX - 4, M.maxX + 2, M.maxZ, M.maxZ + 6);
    this.colliders.box(cx - 0.2, cx + 0.2, M.minZ + 12, -8);
    this.colliders.box(cx - 0.2, cx + 0.2, 8, M.maxZ - 12);

    // pillars along both walls (instanced) + green lights
    const pil = [];
    for (let z = M.minZ + 4; z <= M.maxZ - 4; z += 6) { pil.push([M.minX + 0.6, z], [M.maxX - 0.6, z]); }
    const pGeo = new THREE.BoxGeometry(1, 10.2, 1);
    const pillars = new THREE.InstancedMesh(pGeo, this.mats.column, pil.length);
    const m4 = new THREE.Matrix4();
    pil.forEach(([x, z], i) => { m4.makeTranslation(x, 5.1, z); pillars.setMatrixAt(i, m4); });
    this.root.add(pillars);
    const [g0, g1] = LAYOUT.greenLights;
    for (const z of [g0, g1]) {
      for (const x of [M.minX + 0.2, M.maxX - 0.2]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.6), this.mats.green);
        strip.position.set(x, 5, z); this.root.add(strip);
      }
      const ceil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, 0.6), this.mats.green);
      ceil.position.set(cx, 10.1, z); this.root.add(ceil);
    }
    const greenSign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'ZON LAMPU HIJAU', size: 46 }, { text: 'Sunat lelaki berlari-lari anak', size: 34 }], { w: 768, h: 154 }) }));
    greenSign.position.set(cx, 8.2, g0 - 0.4); greenSign.rotation.y = Math.PI; this.root.add(greenSign);
    const greenSign2 = greenSign.clone(); greenSign2.rotation.y = 0; greenSign2.position.z = g1 + 0.4; this.root.add(greenSign2);

    // Safa & Marwah hills (GLB)
    const place = (pos, id, label, arabic, rot) => {
      const h = hill.clone();
      h.position.copy(pos); h.rotation.y = rot;
      h.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = this.quality.shadows; } });
      this.root.add(h);
      this.colliders.circle(pos.x, pos.z, 3.6);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 2), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: arabic, size: 70, font: 'serif' }, { text: label.toUpperCase(), size: 48 }], { w: 768, h: 220 }) }));
      sign.position.set(pos.x, 8, pos.z + (pos.z < 0 ? -3.6 : 3.4));
      sign.rotation.y = pos.z < 0 ? 0 : Math.PI;
      this.root.add(sign);
      this.anchors[id] = { position: pos.clone(), radius: 7.5, meshes: [h], height: 5.5, label };
    };
    place(LAYOUT.safa, 'safa', 'Bukit Safa', 'الصفا', 0.4);
    place(LAYOUT.marwah, 'marwah', 'Bukit Marwah', 'المروة', 2.2);
  }

  groundHeight(x, z) {
    for (const p of [LAYOUT.safa, LAYOUT.marwah]) {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < 6.3) return 0.3;
    }
    return 0;
  }

  // ---------------------------------------------------------------- preparation plaza & miqat
  _plaza() {
    const P = LAYOUT.plaza;
    const mg = new PartMerger();
    const box = new THREE.BoxGeometry(1, 1, 1);
    // low perimeter walls
    mg.add(box, this.mats.stone, 0, 1, P.maxZ + 1, 0, P.maxX - P.minX + 6, 2, 2);
    mg.add(box, this.mats.stone, P.maxX + 1, 1, (P.minZ + P.maxZ) / 2 + 1, 0, 2, 2, P.maxZ - P.minZ + 4);
    mg.add(box, this.mats.stone, P.minX - 1, 1, (P.minZ + P.maxZ) / 2 + 1, 0, 2, 2, P.maxZ - P.minZ + 4);
    this.colliders.box(P.minX - 10, P.maxX + 10, P.maxZ, P.maxZ + 6);
    this.colliders.box(P.maxX, P.maxX + 6, P.minZ - 2, P.maxZ + 4);
    this.colliders.box(P.minX - 6, P.minX, P.minZ - 2, P.maxZ + 4);
    // palm trees (merged)
    const trunk = new THREE.CylinderGeometry(0.22, 0.32, 1, 6);
    const leaf = new THREE.BoxGeometry(0.5, 0.08, 2.6);
    const palms = [[-30, 88], [30, 88], [-30, 58], [30, 58], [24, 70], [-6, 92], [8, 92]];
    for (const [x, z] of palms) {
      mg.add(trunk, this.mats.wood, x, 3, z, 0, 1, 6, 1);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        mg.add(leaf, this.mats.palmLeaf, x + Math.sin(a) * 1.1, 6.1, z + Math.cos(a) * 1.1, a, 1, 1, 1, 0.35);
      }
      this.colliders.circle(x, z, 0.45);
    }
    // benches
    for (const [x, z, r] of [[18, 80, 0], [-18, 88, 0], [26, 62, Math.PI / 2]]) {
      mg.add(box, this.mats.wood, x, 0.5, z, r, 3, 0.15, 0.8);
      mg.add(box, this.mats.stoneDark, x - (r ? 0 : 1.2), 0.25, z - (r ? 1.2 : 0), r, 0.2, 0.5, 0.7);
      mg.add(box, this.mats.stoneDark, x + (r ? 0 : 1.2), 0.25, z + (r ? 1.2 : 0), r, 0.2, 0.5, 0.7);
      this.colliders.box(x - (r ? 0.45 : 1.55), x + (r ? 0.45 : 1.55), z - (r ? 1.55 : 0.45), z + (r ? 1.55 : 0.45));
    }

    // Miqat mosque pavilion (simulation)
    const px = -27, pz = 80;
    mg.add(box, this.mats.white, px, 2.4, pz, 0, 8, 4.8, 9);
    mg.add(box, this.mats.gold, px, 4.9, pz, 0, 8.3, 0.3, 9.3);
    mg.add(box, this.mats.wallInner, px + 4.02, 1.6, pz, 0, 0.1, 3.2, 2.2);  // doorway
    mg.add(new THREE.CylinderGeometry(1.3, 1.3, 1.2, 12), this.mats.white, px, 5.6, pz);
    mg.add(new THREE.SphereGeometry(2.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.white, px, 5.4, pz, 0, 1, 1.15, 1);
    mg.add(new THREE.CylinderGeometry(0.05, 0.12, 1.4, 6), this.mats.gold, px, 8.7, pz);
    // small minaret
    mg.add(new THREE.CylinderGeometry(0.55, 0.65, 10, 8), this.mats.white, px - 3.2, 5, pz - 3.8);
    mg.add(new THREE.ConeGeometry(0.7, 1.6, 8), this.mats.gold, px - 3.2, 10.8, pz - 3.8);
    this.colliders.box(px - 4, px + 4, pz - 4.5, pz + 4.5);
    this.colliders.circle(px - 3.2, pz - 3.8, 0.7);
    const meshes = mg.addTo(this.root, { cast: this.quality.shadows, receive: true });
    this.cameraBlockers.push(...meshes);
    const msign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'MASJID MIQAT', size: 52 }, { text: 'Zon Miqat (simulasi)', size: 36 }], { w: 768, h: 205 }) }));
    msign.position.set(px + 4.06, 4.0, pz); msign.rotation.y = Math.PI / 2; this.root.add(msign);
    this.anchors.miqat_pavilion = { position: new THREE.Vector3(px + 5, 0, pz), radius: 3.6, meshes: [], height: 4.2, label: 'Masjid Miqat' };

    // Welcome arch sign near spawn
    const wsign = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'MISI UMRAH', size: 64 }, { text: 'Dataran Persediaan Jemaah', size: 40 }], { w: 1024, h: 205 }) }));
    wsign.position.set(0, 5.2, P.maxZ - 0.2); wsign.rotation.y = Math.PI;
    this.root.add(wsign);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.4, 0.5), this.mats.gold);
      post.position.set(s * 6.2, 3.2, P.maxZ - 0.2); this.root.add(post);
    }
  }

  // ---------------------------------------------------------------- props: boards, zamzam, barber, bag
  _board(id, x, z, faceYaw, title, subtitle, icon) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = faceYaw;
    const postMat = this.mats.gold;
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.9, 0.16), postMat);
      post.position.set(s * 1.35, 1.45, 0); g.add(post);
    }
    const tex = textPanelTexture([{ text: icon, size: 64 }, { text: title, size: 40 }, { text: subtitle, size: 28, bold: false }], { w: 512, h: 320 });
    const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0x000000 });
    const back = this.mats.navy;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.62, 0.1), [back, back, back, back, front, back]);
    panel.position.y = 2.05; panel.castShadow = this.quality.shadows;
    g.add(panel);
    this.root.add(g);
    this.colliders.circle(x, z, 1.25);
    this.anchors[id] = { position: new THREE.Vector3(x, 0, z), radius: 2.8, meshes: [panel], height: 3.4, label: title };
  }

  _props() {
    const A = LAYOUT.arcade;
    const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    // Preparation plaza boards
    this._board('board_definisi', -9, 75, face(-9, 75, 0, 86), 'Definisi & Hukum', 'Misi 1', '📜');
    this._board('board_hikmah', 11, 68, face(11, 68, 0, 84), 'Hikmah Umrah', 'Misi 1', '✨');
    this._board('board_syarat', -12, 63, face(-12, 63, 0, 80), 'Syarat Wajib Umrah', 'Misi 4', '✅');
    this._board('board_miqat', -30, 66, face(-30, 66, -15, 72), 'Peta Miqat', 'Misi 4', '🧭');
    // Mataf boards (near arcade)
    this._board('board_rukun', -10, 38, face(-10, 38, 0, 30), 'Tertib Rukun Umrah', 'Misi 2', '🕋');
    this._board('board_wajib', 33, 14, face(33, 14, 20, 20), 'Rukun, Wajib atau Sunat?', 'Misi 3', '⚖️');

    // Zamzam dispensers
    const zx = 14, zz = A - 3;
    const zg = new THREE.Group(); zg.position.set(zx, 0, zz);
    const body = new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.4 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x2a7fc9, roughness: 0.4 });
    for (const s of [-1, 0, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.7), body); c.position.set(s * 1.1, 0.6, 0); c.castShadow = this.quality.shadows; zg.add(c);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.25, 0.72), blue); t.position.set(s * 1.1, 1.3, 0); zg.add(t);
      const tap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.2), this.mats.gold); tap.position.set(s * 1.1, 0.85, 0.42); zg.add(tap);
    }
    const zs = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: 'ماء زمزم  •  AIR ZAMZAM', size: 40 }], { w: 768, h: 180, bg: '#11457a' }) }));
    zs.position.set(0, 2.2, 0.01); zg.add(zs);
    zg.rotation.y = Math.PI;
    this.root.add(zg);
    this.colliders.box(zx - 1.8, zx + 1.8, zz - 0.5, zz + 0.5);
    this.anchors.zamzam = { position: new THREE.Vector3(zx, 0, zz - 0.6), radius: 2.8, meshes: [zg], height: 2.9, label: 'Air Zamzam' };

    // Barber kiosk near Marwah
    const bx = -57.6, bz = 37;
    const kiosk = new THREE.Group(); kiosk.position.set(bx, 0, bz);
    const k1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 4), new THREE.MeshLambertMaterial({ color: 0x1f3a68 })); k1.position.set(0, 1.3, 0); kiosk.add(k1);
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshLambertMaterial({ color: 0x7a1d1d })); chair.position.set(-1.6, 0.45, -1.2); kiosk.add(chair);
    const ks = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: textPanelTexture([{ text: '✂ TAHALLUL', size: 52 }], { w: 768, h: 190 }) }));
    ks.position.set(-0.71, 2.2, 0); ks.rotation.y = -Math.PI / 2; kiosk.add(ks);
    this.root.add(kiosk);
    this.colliders.box(bx - 0.7, bx + 0.7, bz - 2, bz + 2);
    this.colliders.circle(bx - 1.6, bz - 1.2, 0.5);

    // Pilgrim's bag (Beg Jemaah) on a bench in the plaza
    const bag = new THREE.Group(); bag.position.set(18, 0, 80);
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x2c6e49, roughness: 0.7, emissive: 0x000000 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.45), bagMat); b1.position.set(0, 0.95, 0); b1.castShadow = this.quality.shadows; bag.add(b1);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12, Math.PI), this.mats.gold); handle.position.set(0, 1.32, 0); bag.add(handle);
    this.root.add(bag);
    this.anchors.beg_jemaah = { position: new THREE.Vector3(18, 0, 80), radius: 2.6, meshes: [b1], height: 2.2, label: 'Beg Jemaah' };

    // NPC spots (position + facing target)
    this.npcSpots = {
      ustaz_amin: { x: 5, z: 77, look: [0, 86] },
      ustaz_hakim: { x: 7, z: 36, look: [0, 30] },
      ustazah_aisyah: { x: 25, z: 25, look: [10, 15] },
      ustaz_zaid: { x: -19, z: 74, look: [-5, 80] },
      pakcik_hamid: { x: -27, z: 22, look: [-15, 15] },
      kak_salmah: { x: -31, z: -9, look: [-18, -4] },
      jemaah_1: { x: -22, z: -30, look: [-10, -20] },
      jemaah_2: { x: 24, z: -29, look: [10, -20] },
      jemaah_3: { x: 33, z: -6, look: [20, -4] },
      barber: { x: -59.6, z: 35, look: [-64, 30] },
    };
  }

  // ---------------------------------------------------------------- distant city
  _city() {
    const r = seeded(5);
    const n = 46;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    const palette = [0xe9dfcc, 0xd6c9b0, 0xc9bfae, 0xf0ebe0, 0xbfb3a0];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.1;
      const d = 115 + r() * 90;
      const w = 12 + r() * 18, h = 18 + r() * 55, dd = 12 + r() * 18;
      m4.compose(new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(w, h, dd));
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, col.set(palette[i % palette.length]));
    }
    this.root.add(mesh);
    // a tall clock-tower-like landmark (generic)
    const tower = new PartMerger();
    const b = new THREE.BoxGeometry(1, 1, 1);
    tower.add(b, this.mats.stone, 0, 35, 0, 0, 34, 70, 34);
    tower.add(b, this.mats.stone, 0, 95, 0, 0, 20, 50, 20);
    tower.add(b, this.mats.gold, 0, 125, 0, 0, 14, 10, 14);
    tower.add(new THREE.ConeGeometry(6, 30, 8), this.mats.gold, 0, 145, 0);
    const tg = new THREE.Group(); tg.position.set(30, 0, 190);
    tower.addTo(tg, { cast: false, receive: false });
    this.root.add(tg);
  }

  // ---------------------------------------------------------------- ambient crowd (instanced)
  _crowd() {
    const parts = [];
    const add = (w, h, d, x, y, z, color) => {
      const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
      g.translate(x, y, z);
      const c = new THREE.Color(color);
      const cols = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < cols.length; i += 3) { cols[i] = c.r; cols[i + 1] = c.g; cols[i + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      g.deleteAttribute('uv');
      parts.push(g);
    };
    add(0.74, 0.46, 0.4, 0, 0.55, 0, 0xffffff);   // izar / legs
    add(0.7, 0.32, 0.36, 0, 0.16, 0, 0xc8946a);   // lower legs
    add(0.76, 0.78, 0.4, 0, 1.17, 0, 0xfafafa);   // torso
    add(0.32, 0.7, 0.36, -0.55, 1.15, 0, 0xc8946a);
    add(0.32, 0.7, 0.36, 0.55, 1.15, 0, 0xf4f4f4);
    add(0.52, 0.52, 0.52, 0, 1.84, 0, 0xc8946a);  // head
    const geo = mergeGeometries(parts, false);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const r = seeded(21);
    this.crowd = [];
    const ringCount = this.quality.crowd;
    for (let i = 0; i < ringCount; i++) {
      const inner = i % 3 === 0;
      const radius = inner ? 12 + r() * 1.5 : 17.5 + r() * 9.5;
      this.crowd.push({ type: 'ring', radius, angle: r() * Math.PI * 2, speed: (0.9 + r() * 0.6) / radius, phase: r() * 10, scale: 0.88 + r() * 0.2 });
    }
    const M = LAYOUT.masa;
    const masaCount = Math.floor(ringCount * 0.35);
    for (let i = 0; i < masaCount; i++) {
      const lane = r() < 0.5 ? -1 : 1;
      const x = (M.minX + M.maxX) / 2 + lane * (2 + r() * 4.5);
      this.crowd.push({ type: 'masa', x, z: M.minZ + 8 + r() * (M.maxZ - M.minZ - 16), dir: lane, speed: 1.1 + r() * 0.5, phase: r() * 10, scale: 0.88 + r() * 0.2 });
    }
    // a few gender-neutral variations in tint handled through instanceColor
    this.crowdMesh = new THREE.InstancedMesh(geo, mat, this.crowd.length);
    this.crowdMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.crowdMesh.castShadow = this.quality.shadows && this.quality.crowdShadows;
    this.crowdMesh.frustumCulled = false;
    const col = new THREE.Color();
    const tints = [0xffffff, 0xf3eee6, 0xe9e4da, 0xfff8ee];
    this.crowd.forEach((_, i) => this.crowdMesh.setColorAt(i, col.set(tints[i % tints.length])));
    this.root.add(this.crowdMesh);
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._e = new THREE.Euler();
  }

  _tawafGuide() {
    // translucent start line from Hajar Aswad outward — shown only during tawaf (gameplay guide)
    const a = LAYOUT.hajarAngle;
    const len = 26;
    const geo = new THREE.PlaneGeometry(len, 0.35);
    const mat = new THREE.MeshBasicMaterial({ color: 0x35ff7a, transparent: true, opacity: 0.55, depthWrite: false });
    const line = new THREE.Mesh(geo, mat);
    line.rotation.x = -Math.PI / 2;
    line.rotation.z = -a;  // plane lies in XZ after the x-rotation; -a points it along (cos a, sin a)
    const mid = 8 + len / 2;
    line.position.set(Math.cos(a) * mid, 0.02, Math.sin(a) * mid);
    line.visible = false;
    this.root.add(line);
    this.tawafLine = line;
  }

  update(dt, t) {
    if (this.crowdMesh) {
      const M = LAYOUT.masa;
      for (let i = 0; i < this.crowd.length; i++) {
        const c = this.crowd[i];
        let x, z, yaw;
        if (c.type === 'ring') {
          c.angle -= c.speed * dt;                     // counter-clockwise seen from above (Kaabah on the left)
          x = Math.cos(c.angle) * c.radius; z = Math.sin(c.angle) * c.radius;
          // direction of travel = derivative of position wrt -angle
          yaw = Math.atan2(Math.sin(c.angle), -Math.cos(c.angle));
        } else {
          c.z += c.dir * c.speed * dt;
          if (c.z > M.maxZ - 8) { c.z = M.maxZ - 8; c.dir = -1; c.x = (M.minX + M.maxX) / 2 - (2 + (i % 5)); }
          if (c.z < M.minZ + 8) { c.z = M.minZ + 8; c.dir = 1; c.x = (M.minX + M.maxX) / 2 + (2 + (i % 5)); }
          x = c.x; z = c.z; yaw = c.dir > 0 ? 0 : Math.PI;
        }
        const bob = Math.abs(Math.sin(t * 6 + c.phase)) * 0.05;
        this._q.setFromEuler(this._e.set(0, yaw, 0));
        this._m4.compose(this._v.set(x, bob, z), this._q, this._s.setScalar(c.scale));
        this.crowdMesh.setMatrixAt(i, this._m4);
      }
      this.crowdMesh.instanceMatrix.needsUpdate = true;
    }
    if (this.tawafLine && this.tawafLine.visible) this.tawafLine.material.opacity = 0.35 + Math.sin(t * 4) * 0.2;
  }
}
