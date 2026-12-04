import * as THREE from 'three';

// Third-person orbit camera that follows the player and avoids walls.
export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0;
    this.pitch = 0.32;
    this.distance = 7.5;
    this.targetDistance = 7.5;
    this.minD = 3; this.maxD = 15;
    this.sensitivity = 1;
    this.target = new THREE.Vector3();
    this.ray = new THREE.Raycaster();
    this.ray.firstHitOnly = true;
    this._dir = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this.currentD = this.distance;
  }

  update(dt, focus, input, blockers) {
    const look = input.consumeLook();
    const s = 0.0055 * this.sensitivity;
    this.yaw -= look.x * s;
    this.pitch = THREE.MathUtils.clamp(this.pitch + look.y * s, -0.15, 1.2);
    const z = input.consumeZoom();
    if (z) this.targetDistance = THREE.MathUtils.clamp(this.targetDistance + z * 1.1, this.minD, this.maxD);
    this.distance += (this.targetDistance - this.distance) * Math.min(1, dt * 8);

    this.target.lerp(focus, Math.min(1, dt * 12));
    const cp = Math.cos(this.pitch);
    this._dir.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp).normalize();

    // collision: shorten the boom if a wall is in between
    let d = this.distance;
    if (blockers && blockers.length) {
      this.ray.set(this.target, this._dir);
      this.ray.far = this.distance + 0.5;
      const hit = this.ray.intersectObjects(blockers, false)[0];
      if (hit) d = Math.max(1.2, hit.distance - 0.4);
    }
    // ease out when the obstruction clears, snap in when blocked
    this.currentD = d < this.currentD ? d : this.currentD + (d - this.currentD) * Math.min(1, dt * 4);
    this._desired.copy(this.target).addScaledVector(this._dir, this.currentD);
    if (this._desired.y < 0.4) this._desired.y = 0.4;
    this.camera.position.copy(this._desired);
    this.camera.lookAt(this.target);
  }

  snap(focus, yaw) {
    if (yaw !== undefined) this.yaw = yaw;
    this.target.copy(focus);
    this.currentD = this.distance;
  }
}
