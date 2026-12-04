// Bakes the procedural builders in js/world/Models.js into optimized binary glTF (.glb) files.
// Usage: node tools/build-models.mjs   (requires `npm install` for the `three` package)
import { writeFileSync, mkdirSync } from 'node:fs';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { MODEL_BUILDERS, makeMaterials } from '../js/world/Models.js';

// Minimal FileReader polyfill for GLTFExporter in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); this.onload?.({ target: this }); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = `data:${blob.type};base64,${Buffer.from(b).toString('base64')}`; this.onloadend?.(); this.onload?.({ target: this }); }); }
};

const out = new URL('../assets/models/', import.meta.url);
mkdirSync(out, { recursive: true });
const exporter = new GLTFExporter();
for (const [name, build] of Object.entries(MODEL_BUILDERS)) {
  const obj = build(makeMaterials());
  const glb = await exporter.parseAsync(obj, { binary: true });
  writeFileSync(new URL(`${name}.glb`, out), Buffer.from(glb));
  console.log(`${name}.glb  ${(glb.byteLength / 1024).toFixed(1)} KB`);
}
