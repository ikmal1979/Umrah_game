import * as THREE from 'three';

// Reusable Object Interaction System:
// proximity detection -> glowing highlight + prompt -> E / INTERACT -> callback,
// with floating markers for current targets (!) and completed objects (✓).
function markerTexture(kind) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const colors = { target: ['#f5c84c', '#0b1f45'], done: ['#2fbf71', '#ffffff'] };
  const [bg, fg] = colors[kind];
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10;
  g.fillStyle = bg; g.beginPath(); g.arc(64, 58, 44, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(44, 92); g.lineTo(84, 92); g.lineTo(64, 122); g.fill();
  g.shadowBlur = 0;
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(64, 58, 44, 0, Math.PI * 2); g.stroke();
  g.fillStyle = fg; g.font = 'bold 64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(kind === 'target' ? '!' : '✓', 64, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class InteractionSystem {
  constructor(scene) {
    this.scene = scene;
    this.items = new Map();
    this.focus = null;
    this.enabled = true;
    this.tex = { target: markerTexture('target'), done: markerTexture('done') };
    // ground ring under the focused object
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: 0xf5c84c, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.visible = false; ring.renderOrder = 2;
    this.ring = ring; scene.add(ring);
    this.beamGeo = new THREE.CylinderGeometry(0.5, 0.5, 30, 12, 1, true);
    this.beamMat = new THREE.MeshBasicMaterial({ color: 0xf5c84c, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.glow = new THREE.Color(0xf5b830);
  }

  /** anchor: { position: Vector3 (live reference ok), radius, meshes: Object3D[], height, label } */
  register(id, anchor, opts = {}) {
    const mats = [];
    for (const root of anchor.meshes || []) {
      root.traverse((o) => {
        if (!o.isMesh) return;
        const clone = (mt) => { const c = mt.clone(); if (c.emissive) mats.push(c); return c; };
        o.material = Array.isArray(o.material) ? o.material.map(clone) : clone(o.material);
      });
    }
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.target, depthWrite: false, depthTest: false, transparent: true }));
    marker.scale.set(1.1, 1.1, 1); marker.visible = false; marker.renderOrder = 10;
    this.scene.add(marker);
    const beam = new THREE.Mesh(this.beamGeo, this.beamMat);
    beam.visible = false; this.scene.add(beam);
    this.items.set(id, { id, anchor, mats, marker, beam, state: 'none', label: opts.label || anchor.label, verb: opts.verb || 'Berinteraksi', glow: 0 });
  }

  setStates(fn) { for (const it of this.items.values()) it.state = fn(it.id); }

  update(dt, t, playerPos) {
    let best = null, bestScore = Infinity;
    for (const it of this.items.values()) {
      const p = it.anchor.position;
      const d = Math.hypot(playerPos.x - p.x, playerPos.z - p.z);
      const score = d / it.anchor.radius;
      if (this.enabled && score < 1 && score < bestScore) { best = it; bestScore = score; }
      // markers
      const showMarker = it.state === 'target' || it.state === 'done';
      it.marker.visible = showMarker;
      if (showMarker) {
        it.marker.material.map = this.tex[it.state];
        const bob = it.state === 'target' ? Math.sin(t * 3 + p.x) * 0.18 : 0;
        it.marker.position.set(p.x, it.anchor.height + 0.4 + bob, p.z);
        const s = it.state === 'target' ? 1.15 : 0.75;
        it.marker.scale.set(s, s, 1);
      }
      it.beam.visible = it.state === 'target' && d > 6;
      if (it.beam.visible) it.beam.position.set(p.x, 15, p.z);
    }
    this.focus = best;
    for (const it of this.items.values()) {
      const target = it === best ? 0.55 + Math.sin(t * 6) * 0.25 : 0;
      it.glow += (target - it.glow) * Math.min(1, dt * 10);
      for (const m of it.mats) { m.emissive.copy(this.glow); m.emissiveIntensity = it.glow; }
    }
    if (best) {
      const p = best.anchor.position;
      this.ring.visible = true;
      const r = Math.min(best.anchor.radius * 0.55, 9);
      this.ring.scale.set(r, r, r);
      this.ring.position.set(p.x, 0.04 + (best.anchor.groundY || 0), p.z);
      this.ring.material.opacity = 0.55 + Math.sin(t * 6) * 0.25;
    } else this.ring.visible = false;
    this.beamMat.opacity = 0.16 + Math.sin(t * 2) * 0.06;
    return best;
  }
}
