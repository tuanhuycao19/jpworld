import * as THREE from 'three';
import { canvasTexture, fit } from './textures.js';

export function petals(scene, count) {
  const g = new THREE.PlaneGeometry(0.13, 0.17), im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#f9bfd0', side: THREE.DoubleSide }), count);
  im.frustumCulled = false; scene.add(im);
  const P = Array.from({ length: count }, () => ({ x: Math.random() * 44 - 22, y: Math.random() * 10, z: Math.random() * 44 - 22, s: Math.random() * 6 })), o = new THREE.Object3D();
  const wrap = (v, c) => c + ((((v - c + 22) % 44) + 44) % 44) - 22;
  const step = (dt, t, c) => { P.forEach((p, i) => { p.y -= dt * (0.6 + (i % 5) * 0.12); p.x += dt * (0.5 + Math.sin(t + p.s) * 0.5); if (p.y < 0) p.y = 10; o.position.set(wrap(p.x, c.x), p.y, wrap(p.z, c.z)); o.rotation.set(t * 1.3 + p.s, t + p.s, p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; };
  step.mesh = im; return step;
}
// Đèn lồng từ vựng: chạm vào để nhặt từ
export function wordLantern(word) {
  const g = new THREE.Group(), tex = canvasTexture(256, 160, (c) => {
    c.fillStyle = '#fff1cf'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#e2492f'; c.fillRect(0, 0, 256, 14); c.fillRect(0, 146, 256, 14); c.fillStyle = '#2a1c18'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, word.jp.replace('～', ''), 236, 58); c.fillText(word.jp.replace('～', ''), 128, 82);
  });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = 2;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.85, 20, 1, true), new THREE.MeshBasicMaterial({ map: tex })), k = new THREE.MeshStandardMaterial({ color: '#2b2a2e' });
  for (const y of [-0.46, 0.46]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), k); c.position.y = y; g.add(c); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 28), new THREE.MeshBasicMaterial({ color: '#f0b63c', transparent: true, opacity: 0.75, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = -1.32; g.add(m, ring);
  return g;
}
export function fireworks(scene) {
  const live = []; let left = 0, wait = 0;
  return {
    start(n = 16) { left = n; },
    update(dt, c, dir) {
      wait -= dt;
      if (left > 0 && wait <= 0) {
        left--; wait = 0.35 + Math.random() * 0.45; const N = 130, v = [], pos = new Float32Array(N * 3), o = new THREE.Vector3(c.x, 22 + Math.random() * 14, c.z).addScaledVector(dir, 58 + Math.random() * 18).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(Math.random() * 64 - 32));
        for (let i = 0; i < N; i++) { v.push(new THREE.Vector3().randomDirection().multiplyScalar(9 + Math.random() * 3)); o.toArray(pos, i * 3); }
        const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: ['#ff6b4a', '#ffd35c', '#7fd6ff', '#ff9ecb', '#9be58a'][left % 5], size: 0.75, transparent: true, fog: false, depthWrite: false })); p.frustumCulled = false; scene.add(p); live.push({ p, v, t: 0 });
      }
      for (let i = live.length - 1; i >= 0; i--) { const f = live[i], a = f.p.geometry.attributes.position; f.t += dt; f.v.forEach((v, j) => { v.y -= dt * 4; v.multiplyScalar(1 - dt * 0.7); a.setXYZ(j, a.getX(j) + v.x * dt, a.getY(j) + v.y * dt, a.getZ(j) + v.z * dt); }); a.needsUpdate = true; f.p.material.opacity = Math.max(0, 1 - f.t / 2.4); if (f.t > 2.4) { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); live.splice(i, 1); } }
    },
  };
}
