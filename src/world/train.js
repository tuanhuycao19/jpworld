import * as THREE from 'three';
import { Batch } from './batch.js';
import { pointAt, carAt, newTrain, stepTrain, LENGTH } from '../lib/loop.js';

const DECK = 6.6, RAIL = 7.75, CARS = 6, PITCH = 10.2;
export function buildRailway(B) {
  // Mặt cầu, lan can và ray: đoạn thẳng dùng tấm dài, góc cua chia nhỏ
  const straight = 114, arc = LENGTH / 4 - straight, cuts = [];
  for (let q = 0; q < 4; q++) { const o = (q * LENGTH) / 4; cuts.push([o, o + straight]); for (let i = 0; i < 10; i++) cuts.push([o + straight + (arc * i) / 10, o + straight + (arc * (i + 1)) / 10]); }
  for (const [a, b] of cuts) {
    const p = pointAt(a + 1e-6), r = pointAt(b - 1e-6), len = Math.hypot(r.x - p.x, r.z - p.z) + (b - a < 5 ? 0.45 : 0.1);
    B.at((p.x + r.x) / 2, (p.z + r.z) / 2, Math.atan2(p.z - r.z, r.x - p.x), () => {
      B.box('#aaa79e', len, 0.9, 5.4, 0, DECK, 0); B.box('#7c766b', len, 0.1, 3, 0, DECK + 0.9, 0);
      for (const s of [-1, 1]) { B.box('#c9c5ba', len, 0.36, 0.2, 0, DECK + 0.9, s * 2.6); B.box('#5b5f66', len, 0.12, 0.12, 0, DECK + 1, s * 0.72); }
    });
  }
  // Trụ cầu, chừa lòng đường ở bốn cạnh
  const pillar = (s) => { const c = carAt(s, 1); B.at(c.x, c.z, c.ry, () => { B.box('#98948a', 1.3, 5.8, 2.6, 0, 0, 0); B.box('#a39f95', 1.8, 0.8, 4.6, 0, 5.8, 0); }); B.colliders.push({ x0: c.x - 1.2, x1: c.x + 1.2, z0: c.z - 1.2, z1: c.z + 1.2, h: 6.6 }); };
  for (let q = 0; q < 4; q++) { const o = (q * LENGTH) / 4; for (const p of [-57, -44, -31, -20, -10, 10, 20, 31, 44, 57]) pillar(o + 57 + p); pillar(o + straight + arc / 2); }
  // Sân ga trên cao nối với nhà ga
  B.box('#cfc9bb', 62, 1.15, 3.4, 30, DECK + 0.9, -68.1); B.box('#e8c23a', 62, 0.04, 0.35, 30, DECK + 2.05, -69.4); B.box('#b5b0a4', 62, 0.7, 3.4, 30, DECK + 0.2, -68.1);
  for (let x = 2; x <= 58; x += 8) { B.cyl('#39618f', 0.1, 0.1, 3, x, DECK + 2.05, -67.4, 8); B.box('#98948a', 0.7, DECK + 0.2, 0.7, x, 0, -67.2); }
  B.box('#39618f', 60, 0.2, 3.6, 30, DECK + 5.05, -67.9);
}
export function createTrain(scene, glow) {
  const glass = new THREE.MeshStandardMaterial({ color: '#26324a', emissive: '#ffd9a0', emissiveIntensity: 0.15, roughness: 0.3 }); glow.push(glass);
  const cars = Array.from({ length: CARS }, (_, i) => {
    const g = new THREE.Group(), K = new Batch(), end = i === 0 ? 1 : i === CARS - 1 ? -1 : 0, L = 9.6;
    K.box('#f4ead6', L, 2.7, 2.7, 0, 0.55, 0); K.box('#27376b', L + 0.02, 0.75, 2.74, 0, 0.55, 0); K.box('#ee7f62', L + 0.03, 0.18, 2.76, 0, 1.3, 0); K.box('#d8ccb4', L - 0.3, 0.22, 2.2, 0, 3.25, 0); K.box('#8c929b', 3.4, 0.34, 1.5, 0, 3.47, 0);
    for (const x of [-3, 3]) { K.box('#3a3d45', 2.2, 0.4, 1.9, x, 0.12, 0); for (const a of [-0.7, 0.7]) K.add(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 12), '#22242a', x + a, 0.32, 0, Math.PI / 2); }
    for (const x of [-2.4, 2.4]) for (const s of [-1, 1]) K.box('#e2d5bb', 1.3, 2.05, 0.06, x, 0.65, s * 1.37);
    if (i < CARS - 1) K.box('#3f434c', PITCH - L + 0.1, 2.1, 1.7, -PITCH / 2, 0.75, 0);
    if (end) { K.box('#27376b', 0.7, 1.15, 2.5, end * (L / 2 + 0.3), 0.5, 0); K.box('#ee7f62', 0.72, 0.16, 2.52, end * (L / 2 + 0.3), 1.62, 0); for (const s of [-0.85, 0.85]) K.box(end > 0 ? '#fff6d8' : '#d0312d', 0.06, 0.24, 0.42, end * (L / 2 + 0.67), 1.12, s); }
    K.build(g, { rough: 0.35 }); const win = (w, h, d, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glass); m.position.set(x, y, 0); g.add(m); };
    for (const x of [-4.05, 0, 4.05]) win(x ? 1.1 : 2.9, 0.95, 2.78, x, 2.25); for (const x of [-2.4, 2.4]) win(0.8, 0.95, 2.86, x, 2.25); if (end) win(0.1, 1.05, 2.1, end * (L / 2 + 0.02), 2.4);
    scene.add(g); return g;
  });
  const state = newTrain();
  const place = () => cars.forEach((g, i) => { const c = carAt(state.s + ((CARS - 1) / 2 - i) * PITCH); g.position.set(c.x, RAIL, c.z); g.rotation.y = c.ry; });
  place();
  return { state, cars, update(dt) { stepTrain(state, dt); place(); } };
}
