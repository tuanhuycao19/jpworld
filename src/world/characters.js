import * as THREE from 'three';
import { canvasTexture, fit, JP } from './textures.js';

const mats = new Map();
const mat = (c) => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); return mats.get(c); };
const G = {
  head: new THREE.SphereGeometry(0.27, 20, 16), torso: new THREE.CapsuleGeometry(0.21, 0.34, 4, 14), arm: new THREE.CapsuleGeometry(0.066, 0.36, 3, 8),
  leg: new THREE.CapsuleGeometry(0.085, 0.42, 3, 8), shoe: new THREE.BoxGeometry(0.16, 0.1, 0.27), eye: new THREE.SphereGeometry(0.034, 10, 8), ball: new THREE.SphereGeometry(1, 14, 10),
  skirt: new THREE.CylinderGeometry(0.2, 0.33, 0.36, 14), cap: new THREE.SphereGeometry(0.295, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), box: new THREE.BoxGeometry(1, 1, 1),
  ring: new THREE.TorusGeometry(0.07, 0.012, 6, 16), coat: new THREE.CylinderGeometry(0.24, 0.3, 0.62, 14, 1, true),
};

export function makeCharacter(l) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const put = (p, g, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; p.add(m); return m; };
  const limb = (x, y, geo, c, len, end) => { const p = new THREE.Group(); p.position.set(x, y, 0); put(p, geo, c, 0, -len / 2, 0); end(p); body.add(p); return p; };
  const legC = l.skirt ? l.skin : l.bottom;
  const legs = [-0.11, 0.11].map((x) => limb(x, 0.68, G.leg, legC, 0.52, (p) => put(p, G.shoe, '#33241f', 0, -0.62, 0.04)));
  put(body, G.torso, l.top, 0, 0.98, 0);
  if (l.skirt) put(body, G.skirt, l.bottom, 0, 0.7, 0); else put(body, G.ball, l.bottom, 0, 0.72, 0, 0.21, 0.13, 0.2);
  if (l.coat) { const c = put(body, G.coat, '#ffffff', 0, 0.8, -0.01); c.material = c.material.clone(); c.material.side = THREE.DoubleSide; }
  if (l.tie) put(body, G.box, l.tie, 0, 1.06, 0.205, 0.06, 0.24, 0.02);
  if (l.backpack) put(body, G.box, l.backpack, 0, 1.02, -0.28, 0.34, 0.4, 0.18);
  const arms = [-0.27, 0.27].map((x) => limb(x, 1.2, G.arm, l.top, 0.4, (p) => put(p, G.ball, l.skin, 0, -0.45, 0, 0.07)));
  arms[0].rotation.z = -0.12; arms[1].rotation.z = 0.12;
  const head = new THREE.Group(); head.position.y = 1.58; body.add(head);
  put(head, G.head, l.skin, 0, 0, 0, 1, 0.98, 0.96);
  for (const s of [-1, 1]) {
    put(head, G.eye, '#241a1a', s * 0.095, -0.01, 0.245, 1, 1.35, 0.6);
    put(head, G.ball, '#ee9a8c', s * 0.155, -0.085, 0.205, 0.036, 0.022, 0.02);
    put(head, G.ball, l.skin, s * 0.265, -0.02, 0, 0.045);
  }
  put(head, G.ball, '#a8483f', 0, -0.11, 0.25, 0.034, 0.012, 0.012);
  const cap = put(head, G.cap, l.hair, 0, 0.015, -0.02); cap.rotation.x = -0.32;
  put(head, G.ball, l.hair, 0, 0.17, 0.17, 0.2, 0.07, 0.09);
  if (l.style === 'long') put(head, G.ball, l.hair, 0, -0.18, -0.15, 0.25, 0.4, 0.14);
  if (l.style === 'bob') { put(head, G.ball, l.hair, 0, -0.06, -0.12, 0.29, 0.25, 0.2); for (const s of [-1, 1]) put(head, G.ball, l.hair, s * 0.25, -0.05, 0.03, 0.06, 0.2, 0.13); }
  if (l.style === 'bun') put(head, G.ball, l.hair, 0, 0.26, -0.18, 0.13);
  if (l.style === 'twin') for (const s of [-1, 1]) { put(head, G.ball, l.hair, s * 0.33, -0.08, -0.06, 0.09, 0.2, 0.09); put(head, G.ball, '#e2492f', s * 0.29, 0.07, -0.05, 0.05); }
  if (l.glasses) for (const s of [-1, 1]) put(head, G.ring, '#2b2b2b', s * 0.095, -0.01, 0.275);
  if (l.beard) put(head, G.ball, l.hair, 0, -0.17, 0.12, 0.18, 0.1, 0.14);
  root.scale.setScalar(l.scale ?? 1);
  let phase = 0;
  return {
    root, body, head,
    animate(dt, speed, t) {
      phase += dt * (3 + speed * 1.6);
      const k = Math.min(1, speed / 3), a = Math.sin(phase) * 0.75 * k;
      legs[0].rotation.x = a; legs[1].rotation.x = -a; arms[0].rotation.x = -a; arms[1].rotation.x = a;
      body.position.y = Math.abs(Math.sin(phase)) * 0.05 * k + Math.sin(t * 2 + root.id) * 0.008;
      head.rotation.z = Math.sin(t * 0.9 + root.id) * 0.03;
    },
  };
}
export function nameTag(text) {
  const make = (done) => canvasTexture(320, 96, (g) => {
    g.beginPath(); g.roundRect(6, 14, 308, 68, 34); g.fillStyle = done ? '#2c7a5b' : '#fffdf6'; g.fill();
    g.fillStyle = done ? '#fff' : '#1f2a4d'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, (done ? '✓ ' : '') + text, 270, 42); g.fillText((done ? '✓ ' : '') + text, 160, 50);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: make(false), depthWrite: false }));
  s.scale.set(1.7, 0.51, 1);
  return { sprite: s, done() { s.material.map.dispose(); s.material.map = make(true); s.material.needsUpdate = true; } };
}
