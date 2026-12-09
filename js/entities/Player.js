import * as THREE from 'three';
import { BlockyCharacter, SKIN } from './BlockyCharacter.js';

// Male pilgrims wear the two-piece ihram; female pilgrims wear ordinary clothing
// that covers the aurat (face and palms uncovered).
const LOOKS = {
  L: { skin: SKIN.medium, outfit: 'ihram', hair: '#2a1f18' },
  P: { skin: SKIN.medium, outfit: 'dress', color: '#f4f1ea', accent: '#2b4a7a', headwear: 'hijab', female: true },
};

export class Player {
  constructor(scene, gender = 'L') {
    this.scene = scene;
    this.gender = gender === 'P' ? 'P' : 'L';
    this.char = new BlockyCharacter(LOOKS[this.gender]);
    this.object = this.char.root;
    scene.add(this.object);
    this.position = this.object.position;
    this.yaw = 0;              // facing angle (character faces +z at yaw 0)
    this.vy = 0;
    this.grounded = true;
    this.speed = 0;            // current horizontal speed
    this.running = false;
    this.radius = 0.42;
    this.walkSpeed = 4.6;
    this.runSpeed = 7.8;
    this.velocity = new THREE.Vector3();
    // blob shadow for low quality (no shadow maps)
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02;
    this.blob = blob; scene.add(blob);
  }

  get female() { return this.gender === 'P'; }

  /** Swap the character model (keeps position and facing). */
  setGender(gender, castShadow = true) {
    gender = gender === 'P' ? 'P' : 'L';
    if (gender === this.gender) return;
    this.gender = gender;
    const old = this.object;
    this.char = new BlockyCharacter(LOOKS[gender]);
    this.object = this.char.root;
    this.object.position.copy(old.position);
    this.object.rotation.y = this.yaw;
    this.scene.remove(old);
    this.scene.add(this.object);
    this.position = this.object.position;
    this.object.traverse((o) => { if (o.isMesh) o.castShadow = castShadow; });
  }

  setPose(x, z, yaw) {
    this.position.set(x, 0, z); this.yaw = yaw; this.object.rotation.y = yaw;
    this.vy = 0; this.velocity.set(0, 0, 0);
  }

  jump() { if (this.grounded) { this.vy = 6.2; this.grounded = false; } }

  update(dt, input, camYaw, world) {
    const mx = input.move.x, my = input.move.y;
    const mag = Math.min(1, Math.hypot(mx, my));
    // camera-relative directions
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    let dx = fx * my + rx * mx, dz = fz * my + rz * mx;
    const len = Math.hypot(dx, dz);
    this.running = input.run && mag > 0.1;
    const target = mag > 0.05 ? (this.running ? this.runSpeed : this.walkSpeed * Math.max(0.45, mag)) : 0;
    if (len > 0.001) { dx /= len; dz /= len; }
    // accelerate smoothly
    const accel = this.grounded ? 14 : 5;
    this.velocity.x += ((dx * target) - this.velocity.x) * Math.min(1, accel * dt);
    this.velocity.z += ((dz * target) - this.velocity.z) * Math.min(1, accel * dt);
    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;
    world.colliders.resolve(this.position, this.radius);
    this.speed = Math.hypot(this.velocity.x, this.velocity.z);

    if (len > 0.001 && target > 0) {
      const desired = Math.atan2(dx, dz);
      let diff = desired - this.yaw;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.yaw += diff * Math.min(1, dt * 12);
    }
    this.object.rotation.y = this.yaw;

    // vertical
    const ground = world.groundHeight(this.position.x, this.position.z);
    this.vy -= 18 * dt;
    this.position.y += this.vy * dt;
    if (this.position.y <= ground) { this.position.y = ground; this.vy = 0; this.grounded = true; }

    this.char.animate(dt, this.speed, !this.grounded);
    this.blob.position.set(this.position.x, ground + 0.02, this.position.z);
  }
}
