// Roblox-inspired blocky character with simple procedural animation.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const VC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

const matCache = new Map();
function m(color, extra) {
  const key = color + (extra ? JSON.stringify(Object.keys(extra)) : '');
  if (!extra && matCache.has(key)) return matCache.get(key);
  const mat = new THREE.MeshLambertMaterial({ color, ...extra });
  if (!extra) matCache.set(key, mat);
  return mat;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}

const faceCache = new Map();
function faceTexture(skin, opts = {}) {
  const key = skin + JSON.stringify(opts);
  if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d1a1a';
    const ey = opts.female ? 58 : 54;
    g.beginPath(); g.roundRect(36, ey, 14, 20, 6); g.fill();
    g.beginPath(); g.roundRect(78, ey, 14, 20, 6); g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(40, ey + 4, 4, 5); g.fillRect(82, ey + 4, 4, 5);
    g.strokeStyle = '#1d1a1a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(64, 84, 16, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    if (!opts.female) { g.lineWidth = 5; g.beginPath(); g.moveTo(32, 44); g.lineTo(52, 42); g.moveTo(76, 42); g.lineTo(96, 44); g.stroke(); }
    if (opts.beard) {
      g.fillStyle = opts.beard; g.beginPath();
      g.moveTo(20, 80); g.quadraticCurveTo(64, 150, 108, 80); g.lineTo(108, 128); g.lineTo(20, 128); g.fill();
      g.strokeStyle = skin; g.lineWidth = 6; g.beginPath(); g.arc(64, 86, 12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    }
    if (opts.blush) { g.fillStyle = 'rgba(230,120,120,0.35)'; g.beginPath(); g.arc(30, 84, 8, 0, 7); g.arc(98, 84, 8, 0, 7); g.fill(); }
  });
  faceCache.set(key, t);
  return t;
}

let ihramCache = null;
function ihramTextures(skin) {
  if (ihramCache) return ihramCache;
  const draw = (expose) => (g, w, h) => {
    g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,160,170,0.35)'; g.lineWidth = 3;
    for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 28, 0); g.lineTo(i * 28 + 70, h); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,0.035)';
    for (let i = 0; i < 300; i++) g.fillRect((i * 37) % w, (i * 53) % h, 2, 2);
    if (expose) {
      // expose = 'left' or 'right' side of the texture (top corner)
      const x0 = expose === 'right' ? w * 0.45 : w * 0.55;
      g.fillStyle = skin; g.beginPath();
      if (expose === 'right') { g.moveTo(x0, 0); g.lineTo(w, 0); g.lineTo(w, h * 0.55); }
      else { g.moveTo(x0, 0); g.lineTo(0, 0); g.lineTo(0, h * 0.55); }
      g.closePath(); g.fill();
    }
  };
  ihramCache = {
    normal: canvasTex(128, 128, draw(false)),
    back: canvasTex(128, 128, draw('right')),   // -z face: u grows toward -x (character's right)
    front: canvasTex(128, 128, draw('left')),   // +z face: u grows toward +x
  };
  return ihramCache;
}

export const SKIN = { light: '#f1c9a5', medium: '#d9a57a', tan: '#b97f55', dark: '#7d5236' };

/**
 * opts: { skin, outfit: 'ihram'|'jubah'|'dress'|'casual', color, accent, headwear: null|'kopiah'|'hijab'|'serban',
 *         hair, beard, female, scale }
 */
export class BlockyCharacter {
  constructor(opts = {}) {
    this.opts = { skin: SKIN.medium, outfit: 'ihram', color: '#fbfbf8', accent: '#1f3a68', hair: '#2a1f18', ...opts };
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.phase = 0;
    this.gestureT = 0; this.gestureType = null;
    this._build();
    const s = this.opts.scale || 1;
    this.root.scale.setScalar(s);
  }

  /** Untextured parts are batched per parent group and merged into one vertex-coloured mesh. */
  _box(w, h, d, material, x, y, z, parent, opts = {}) {
    return this._add(new THREE.BoxGeometry(w, h, d), material, x, y, z, parent, opts);
  }

  _add(geo, material, x, y, z, parent, opts = {}) {
    if (Array.isArray(material) || opts.separate) {
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    }
    const key = opts.bucket || parent.uuid;
    if (!this.buckets.has(key)) this.buckets.set(key, { parent, geos: [] });
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.translate(x, y, z);
    g.deleteAttribute('uv');
    const c = material.color;
    const cols = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < cols.length; i += 3) { cols[i] = c.r; cols[i + 1] = c.g; cols[i + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    this.buckets.get(key).geos.push(g);
    return null;
  }

  _flush() {
    for (const [key, b] of this.buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(b.geos, false), VC_MAT);
      mesh.castShadow = true;
      b.parent.add(mesh);
      if (key === 'hair') this.hairMesh = mesh;
    }
    this.buckets.clear();
  }

  _build() {
    this.buckets = new Map();
    const o = this.opts;
    const skin = m(o.skin);
    const LEG_H = 0.78, LEG_W = 0.37, TORSO_W = 0.76, TORSO_H = 0.78, D = 0.4, ARM_W = 0.34, HEAD = 0.54;
    this.dims = { LEG_H, TORSO_H, HEAD };
    const hipY = LEG_H;
    const cloth = o.outfit === 'ihram' ? m('#fbfbf8') : m(o.color);
    const pants = o.outfit === 'casual' ? m(o.accent) : cloth;
    const sandal = m('#5b3a24');

    // Legs (pivot at hip)
    this.legs = [-1, 1].map((side) => {
      const g = new THREE.Group(); g.position.set(side * LEG_W / 2, hipY, 0); this.body.add(g);
      if (o.outfit === 'ihram') {
        this._box(LEG_W, 0.46, D, cloth, 0, -0.23, 0, g);
        this._box(LEG_W * 0.96, 0.3, D * 0.96, skin, 0, -0.61, 0, g);
      } else {
        this._box(LEG_W, LEG_H - 0.04, D, pants, 0, -(LEG_H - 0.04) / 2, 0, g);
      }
      this._box(LEG_W + 0.02, 0.07, D + 0.08, sandal, 0, -LEG_H + 0.03, 0.03, g);
      return g;
    });

    // Torso
    let torsoMat;
    if (o.outfit === 'ihram') {
      const tex = ihramTextures(o.skin);
      this.ihramTex = tex;
      const side = new THREE.MeshLambertMaterial({ map: tex.normal });
      this.torsoFront = new THREE.MeshLambertMaterial({ map: tex.normal });
      this.torsoBack = new THREE.MeshLambertMaterial({ map: tex.normal });
      torsoMat = [side, side, side, side, this.torsoFront, this.torsoBack];
      // izar wrap (skirt) around hips
      this._box(TORSO_W + 0.06, 0.32, D + 0.06, cloth, 0, hipY - 0.1, 0, this.body);
    } else {
      torsoMat = cloth;
    }
    this.torso = this._box(TORSO_W, TORSO_H, D, torsoMat, 0, hipY + TORSO_H / 2, 0, this.body);
    if (o.outfit === 'jubah' || o.outfit === 'dress') {
      // long robe covering legs
      this._box(TORSO_W + 0.08, LEG_H - 0.12, D + 0.1, cloth, 0, hipY - (LEG_H - 0.12) / 2 + 0.02, 0, this.body);
    }
    if (o.outfit === 'casual') {
      this._box(TORSO_W + 0.02, TORSO_H * 0.9, D + 0.03, m(o.accent), 0, hipY + TORSO_H * 0.47, 0, this.body);
      this._box(TORSO_W * 0.5, TORSO_H * 0.86, D + 0.04, m(o.color), 0, hipY + TORSO_H * 0.5, 0.01, this.body);
    }

    // Arms (pivot at shoulder)
    const shoulderY = hipY + TORSO_H - 0.06;
    this.arms = [-1, 1].map((side) => {
      const g = new THREE.Group(); g.position.set(side * (TORSO_W / 2 + ARM_W / 2), shoulderY, 0); this.body.add(g);
      if (o.outfit === 'ihram') {
        const sleeve = this._box(ARM_W + 0.02, 0.24, D + 0.02, cloth, 0, -0.06, 0, g, { separate: side === -1 });
        this._box(ARM_W, 0.62, D * 0.92, skin, 0, -0.4, 0, g);
        // Character faces +z, so its RIGHT arm is on the -x side.
        if (side === -1) this.rightSleeve = sleeve;
      } else {
        const sleeveMat = o.outfit === 'casual' ? m(o.color) : cloth;
        this._box(ARM_W, 0.56, D * 0.95, sleeveMat, 0, -0.24, 0, g);
        this._box(ARM_W * 0.95, 0.2, D * 0.9, skin, 0, -0.62, 0, g);
      }
      return g;
    });

    // Head
    const headY = hipY + TORSO_H + HEAD / 2 + 0.02;
    this.head = new THREE.Group(); this.head.position.set(0, headY, 0); this.body.add(this.head);
    const faceMat = new THREE.MeshLambertMaterial({ map: faceTexture(o.skin, { beard: o.beard, female: o.female, blush: o.female }) });
    const mats = [skin, skin, skin, skin, faceMat, skin];
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(HEAD, HEAD, HEAD), mats);
    headMesh.castShadow = true; this.head.add(headMesh);
    this.headMesh = headMesh;

    if (o.hair && o.headwear !== 'hijab') {
      const hair = m(o.hair), hb = { bucket: 'hair' };
      this._box(HEAD + 0.04, 0.12, HEAD + 0.04, hair, 0, HEAD / 2 + 0.03, 0, this.head, hb);
      this._box(HEAD + 0.04, HEAD * 0.55, 0.08, hair, 0, HEAD * 0.18, -HEAD / 2 - 0.02, this.head, hb);
      this._box(0.06, HEAD * 0.3, HEAD * 0.6, hair, -HEAD / 2 - 0.02, HEAD * 0.28, -HEAD * 0.15, this.head, hb);
      this._box(0.06, HEAD * 0.3, HEAD * 0.6, hair, HEAD / 2 + 0.02, HEAD * 0.28, -HEAD * 0.15, this.head, hb);
      this.stubble = this._box(HEAD + 0.02, 0.04, HEAD + 0.02, m('#b88a66'), 0, HEAD / 2 + 0.01, 0, this.head, { separate: true });
      this.stubble.visible = false;
    }
    if (o.headwear === 'kopiah') this._add(new THREE.CylinderGeometry(HEAD * 0.56, HEAD * 0.58, 0.18, 12), m('#ffffff'), 0, HEAD / 2 + 0.1, 0, this.head);
    if (o.headwear === 'serban') this._add(new THREE.CylinderGeometry(HEAD * 0.62, HEAD * 0.66, 0.28, 12), m('#ffffff'), 0, HEAD / 2 + 0.1, 0, this.head);
    if (o.headwear === 'hijab') {
      const hj = m(o.accent);
      this._box(HEAD + 0.1, 0.1, HEAD + 0.1, hj, 0, HEAD / 2 + 0.05, -0.0, this.head);
      this._box(HEAD + 0.1, HEAD + 0.12, 0.1, hj, 0, -0.02, -HEAD / 2 - 0.05, this.head);
      this._box(0.08, HEAD + 0.12, HEAD + 0.1, hj, -HEAD / 2 - 0.04, -0.02, 0, this.head);
      this._box(0.08, HEAD + 0.12, HEAD + 0.1, hj, HEAD / 2 + 0.04, -0.02, 0, this.head);
      this._box(HEAD + 0.1, 0.1, 0.08, hj, 0, HEAD / 2 - 0.03, HEAD / 2 + 0.03, this.head);
      // drape over shoulders
      this._box(TORSO_W + 0.12, 0.34, D + 0.14, hj, 0, hipY + TORSO_H - 0.12, 0, this.body);
    }
    this.height = headY + HEAD / 2;
    this._flush();
  }

  /** Idtiba' (expose right shoulder) — sunat for men during tawaf followed by sa'ie. */
  setIdtiba(on) {
    if (!this.torsoFront) return;
    this.torsoFront.map = on ? this.ihramTex.front : this.ihramTex.normal;
    this.torsoBack.map = on ? this.ihramTex.back : this.ihramTex.normal;
    this.torsoFront.needsUpdate = this.torsoBack.needsUpdate = true;
    if (this.rightSleeve) this.rightSleeve.material = on ? m(this.opts.skin) : m('#fbfbf8');
  }

  setHair(style) {
    if (!this.hairMesh) return;
    const shaved = style === 'shaved';
    this.hairMesh.visible = !shaved;
    this.stubble.visible = shaved;
  }

  gesture(type, dur = 1.2) { this.gestureType = type; this.gestureT = dur; }

  /** speed: horizontal speed (m/s), airborne: bool */
  animate(dt, speed, airborne = false) {
    const moving = speed > 0.2;
    this.phase += dt * (moving ? 2.2 + speed * 1.3 : 0);
    const amp = moving ? Math.min(0.9, 0.35 + speed * 0.09) : 0;
    const target = Math.sin(this.phase) * amp;
    const lerp = (a, b, t) => a + (b - a) * Math.min(1, t);
    this.legs[0].rotation.x = lerp(this.legs[0].rotation.x, airborne ? -0.5 : target, dt * 14);
    this.legs[1].rotation.x = lerp(this.legs[1].rotation.x, airborne ? 0.3 : -target, dt * 14);
    let a0 = -target * 0.9, a1 = target * 0.9;
    if (airborne) { a0 = -2.6; a1 = -2.6; }
    if (this.gestureT > 0) {
      this.gestureT -= dt;
      if (this.gestureType === 'istilam') a0 = -2.4;            // raise right hand toward Hajar Aswad
      if (this.gestureType === 'wave') a0 = -2.6 + Math.sin(this.gestureT * 14) * 0.3;
      if (this.gestureType === 'talk') a0 = -0.8 + Math.sin(this.gestureT * 6) * 0.25;
      if (this.gestureType === 'doa') { a0 = -1.3; a1 = -1.3; }
    }
    this.arms[0].rotation.x = lerp(this.arms[0].rotation.x, a0, dt * 12);
    this.arms[1].rotation.x = lerp(this.arms[1].rotation.x, a1, dt * 12);
    this.arms[0].rotation.z = lerp(this.arms[0].rotation.z, this.gestureT > 0 && this.gestureType === 'doa' ? 0.3 : 0, dt * 10);
    this.arms[1].rotation.z = lerp(this.arms[1].rotation.z, this.gestureT > 0 && this.gestureType === 'doa' ? -0.3 : 0, dt * 10);
    const bob = moving && !airborne ? Math.abs(Math.sin(this.phase)) * 0.06 : Math.sin(performance.now() / 700) * 0.008;
    this.body.position.y = bob;
  }
}

export function makeNameTag(text, sub, color = '#f5c84c') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(10,24,52,0.82)';
  g.beginPath(); g.roundRect(16, 14, 480, 100, 26); g.fill();
  g.strokeStyle = color; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#ffffff'; g.font = 'bold 44px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText(text, 256, sub ? 60 : 78);
  if (sub) { g.fillStyle = color; g.font = '30px system-ui, sans-serif'; g.fillText(sub, 256, 98); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  sp.scale.set(2.4, 0.6, 1);
  return sp;
}
