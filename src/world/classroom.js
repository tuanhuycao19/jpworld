import * as THREE from 'three';
import { Batch } from './batch.js';
import { canvasTexture, drawBoard } from './textures.js';
import { makeCharacter } from './characters.js';
import { npcs, teacher } from '../data/npcs.js';

export function buildClassroom() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe0f2');
  const B = new Batch();
  for (let i = 0; i < 16; i++) B.box(i % 2 ? '#c99a63' : '#c08f58', 0.8, 0.1, 11, -6 + i * 0.8 + 0.4, -0.1, 0);
  B.box('#f3ecdc', 12.8, 4, 0.2, 0.4, 0, -5.1); B.box('#a87b4f', 12.8, 0.9, 0.06, 0.4, 0, -4.98); B.box('#f3ecdc', 0.2, 4, 11, 6.8, 0, 0); B.box('#a87b4f', 0.06, 0.9, 11, 6.68, 0, 0); B.box('#faf7ee', 12.8, 0.1, 11, 0.4, 4, 0);
  B.box('#f3ecdc', 0.2, 1, 11, -6, 0, 0); B.box('#f3ecdc', 0.2, 0.6, 11, -6, 3.4, 0); for (let z = -5; z <= 5; z += 2.5) B.box('#efe5d0', 0.24, 4, 0.22, -6, 0, z);
  B.box('#8a5a3c', 7, 2.75, 0.1, 0, 0.95, -4.95); B.box('#d9c7a5', 6.8, 0.07, 0.2, 0, 0.95, -4.85);
  B.box('#a5713f', 1.7, 1, 0.8, 3.8, 0, -3.3); B.box('#7f5530', 1.8, 0.06, 0.9, 3.8, 1, -3.3);
  const desk = (x, z) => { B.box('#d4a467', 1.1, 0.06, 0.65, x, 0.72, z); for (const a of [-0.48, 0.48]) for (const b of [-0.26, 0.26]) B.box('#7a828c', 0.05, 0.72, 0.05, x + a, 0, z + b); B.box('#d4a467', 0.5, 0.05, 0.45, x, 0.44, z + 0.65); B.box('#d4a467', 0.5, 0.35, 0.05, x, 0.65, z + 0.87); for (const a of [-0.2, 0.2]) B.box('#7a828c', 0.04, 0.44, 0.4, x + a, 0, z + 0.65); B.box('#fffdf6', 0.3, 0.02, 0.22, x - 0.1, 0.78, z); };
  for (const z of [-1.7, 0.2]) for (const x of [-4, -1.9, 1.9, 4]) desk(x, z);
  B.build(scene);
  const board = canvasTexture(1024, 400, () => {}), bm = new THREE.Mesh(new THREE.PlaneGeometry(6.7, 2.55), new THREE.MeshBasicMaterial({ map: board })); bm.position.set(0, 2.32, -4.88); scene.add(bm);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3), new THREE.MeshBasicMaterial({ map: canvasTexture(320, 384, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 320, 384); g.fillStyle = '#1f2a4d'; g.font = '700 38px "Zen Maru Gothic", sans-serif'; g.textAlign = 'center'; ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも'].forEach((r, y) => [...r].forEach((c, x) => g.fillText(c, 40 + x * 60, 56 + y * 51))); }) })); poster.position.set(5.2, 2.35, -4.97); scene.add(poster);
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9b98c', 2.1)); const sun = new THREE.DirectionalLight('#fff0d0', 2); sun.position.set(-9, 7, 3); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sun.shadow.mapSize.setScalar(1024); sun.shadow.normalBias = 0.04; scene.add(sun);
  const people = []; const t = makeCharacter(teacher.look); t.root.position.set(-4.1, 0, -3.9); t.root.rotation.y = 0.45; scene.add(t.root); people.push(t);
  [['rin', -4, -1.05], ['jiu', 4, -1.05], ['hana', 1.9, 0.85]].forEach(([id, x, z]) => { const p = npcs.find((n) => n.id === id), c = makeCharacter(p.look); c.root.position.set(x, -0.25, z); c.root.rotation.y = Math.PI; scene.add(c.root); people.push(c); });
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
  let last = { main: 'きょうしつ', sub: 'Lớp học' };
  const draw = (d) => { last = d; const g = board.image.getContext('2d'); drawBoard(g, 1024, 400, d); board.needsUpdate = true; };
  return {
    scene, camera, board: draw, redraw: () => draw(last),
    layout(W, H, panelW, panelH) {
      const fw = (W - panelW) / W, a = W / H, need = 11.6 / fw / a / 2 / 8.2; camera.aspect = a; camera.fov = Math.min(100, Math.max(34, THREE.MathUtils.radToDeg(Math.atan(need)) * 2));
      camera.setViewOffset(W, H, panelW / 2, panelH / 2, W, H); camera.updateProjectionMatrix();
    },
    update(dt, time) { people.forEach((p) => p.animate(dt, 0, time)); camera.position.set(Math.sin(time * 0.25) * 0.08, 2.05 + Math.sin(time * 0.4) * 0.02, 3.3); camera.lookAt(0, 2.05, -4.9); },
  };
}
