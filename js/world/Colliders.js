// Lightweight 2D (XZ-plane) collision: axis-aligned boxes and circles.
export class Colliders {
  constructor() { this.boxes = []; this.circles = []; }
  box(minX, maxX, minZ, maxZ) { this.boxes.push({ minX, maxX, minZ, maxZ }); }
  circle(x, z, r) { this.circles.push({ x, z, r }); }

  /** Push a circle (pos.x, pos.z, radius) out of all colliders. Mutates pos. */
  resolve(pos, radius) {
    for (let iter = 0; iter < 2; iter++) {
      for (const b of this.boxes) {
        const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        let dx = pos.x - cx, dz = pos.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < radius * radius) {
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            pos.x = cx + (dx / d) * radius; pos.z = cz + (dz / d) * radius;
          } else {
            // centre inside the box: push out along the shallowest axis
            const pen = [pos.x - b.minX, b.maxX - pos.x, pos.z - b.minZ, b.maxZ - pos.z];
            const i = pen.indexOf(Math.min(...pen));
            if (i === 0) pos.x = b.minX - radius; else if (i === 1) pos.x = b.maxX + radius;
            else if (i === 2) pos.z = b.minZ - radius; else pos.z = b.maxZ + radius;
          }
        }
      }
      for (const c of this.circles) {
        const dx = pos.x - c.x, dz = pos.z - c.z;
        const min = c.r + radius;
        const d2 = dx * dx + dz * dz;
        if (d2 < min * min) {
          const d = Math.sqrt(d2) || 1e-4;
          pos.x = c.x + (dx / d) * min; pos.z = c.z + (dz / d) * min;
        }
      }
    }
    return pos;
  }
}
