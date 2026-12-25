import * as THREE from 'three';
import { Batch } from './batch.js';
import { buildCafes } from './cafes.js';
import { buildRailway, createTrain } from './train.js';
import { facade, signMaterial, canvasTexture, grainy, glowTexture, JP } from './textures.js';

export const places = [
  { id: 'gakkou', jp: 'がっこう', k: '学校', vi: 'Trường học', x: -42, z: -26, r: 19, color: '#e2492f' },
  { id: 'daigaku', jp: 'あおば だいがく', k: '青葉大学', vi: 'Đại học Aoba', x: 46, z: -25, r: 15, color: '#3f8f5b' },
  { id: 'eki', jp: 'えき', k: '駅', vi: 'Nhà ga', x: 30, z: -53, r: 13, color: '#2f6fb3' },
  { id: 'ginkou', jp: 'ぎんこう', k: '銀行', vi: 'Ngân hàng', x: 20, z: 10, r: 9, color: '#8a6a2a' },
  { id: 'byouin', jp: 'にじいろ びょういん', k: '虹色病院', vi: 'Bệnh viện Nijiiro', x: 48, z: 17, r: 14, color: '#2f9aa8' },
  { id: 'kaisha', jp: 'ほしぞら でんき', k: '星空電気', vi: 'Công ty Hoshizora Denki', x: 14, z: -13, r: 8, color: '#4b4fae' },
  { id: 'jinja', jp: 'じんじゃ', k: '神社', vi: 'Đền thờ', x: -44, z: 50, r: 24, color: '#c8402f' },
  { id: 'kouen', jp: 'こうえん', k: '公園', vi: 'Công viên', x: 22, z: 50, r: 14, color: '#5c9a3a' },
  { id: 'mise', jp: 'みせ', k: '店', vi: 'Dãy cửa hàng', x: -34, z: 10, r: 19, color: '#d07a1f' },
  { id: 'yamakaze', jp: 'やまかぜ コーヒー', k: '喫茶店', vi: 'Cà phê phin Yamakaze', x: 21, z: -40, r: 9, color: '#2f4a7a' },
  { id: 'hoshineko', jp: 'ほしねこ カフェ', k: '喫茶店', vi: 'Cà phê Hoshineko', x: 20, z: 32, r: 9, color: '#6b3558' },
  { id: 'kousaten', jp: 'こうさてん', k: '交差点', vi: 'Ngã tư lớn', x: 0, z: 0, r: 13, color: '#444a5e' },
];
export const SCHOOL_DOOR = new THREE.Vector3(-42, 0, -34.5);
export const LED_SPOT = new THREE.Vector3(18.5, 0, -10.6);
export const PARK_GATE = new THREE.Vector3(-18.6, 0, -11);
export const BOUND = 70;

// Cụm hoa hoặc lá có bề mặt gồ ghề
function puff(detail) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 9 + y * 5) * Math.cos(z * 8 - y * 6); p.setXYZ(i, x * k, y * k, z * k); }
  // Pháp tuyến hướng từ tâm ra để tán lá mềm, không lộ cạnh tam giác
  const n = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
const foliage = () => { const t = canvasTexture(256, 256, (g) => { g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { const v = 165 + Math.random() * 90; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 5, 3.4, Math.random() * 3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: 1 }); };
export function buildCity(scene, lite) {
  const B = new Batch(), anim = [], glow = [];
  let seed = 42; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const F = [
    facade('#cfc8ba', '#6f8ea6', 'std', 1), facade('#9fb0b8', '#4d6a83', 'band', 2), facade('#b9836a', '#7d93a1', 'std', 3),
    facade('#e6e1d6', '#86a3b5', 'band', 4), facade('#59657a', '#8fb3cc', 'tall', 5), facade('#d9c3a5', '#7c97a5', 'std', 6),
  ];
  const sign = (text, w, h, x, y, z, ry, opt) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMaterial(text, { w, h, ...opt }));
    m.position.set(x, y, z).applyMatrix4(B.m); m.rotation.y = ry + Math.atan2(B.m.elements[8], B.m.elements[0]); scene.add(m); return m;
  };
  const tower = (mi, w, h, d, x, z) => {
    B.walls(F[mi], w, h, d, x, z); B.box('#8d8f92', w + 0.3, 0.5, d + 0.3, x, h, z);
    B.box('#a9abad', w * 0.3, 1.8, d * 0.3, x - w * 0.18, h + 0.5, z); if (R() < 0.5) { B.cyl('#b0a28c', 1, 1, 1.8, x + w * 0.22, h + 0.9, z - d * 0.15, 18); B.box('#6e6a60', 1.6, 0.4, 1.6, x + w * 0.22, h + 0.5, z - d * 0.15); }
    roofKit(x, z, w, d, h + 0.5); B.box('#6f6c66', w + 0.24, 0.7, d + 0.24, x, 0, z); B.box('#a8a59c', w + 0.4, 0.14, d + 0.4, x, 0.7, z);
    for (const a of [-1, 1]) for (const b of [-1, 1]) B.box('#a8a59c', 0.36, h, 0.36, x + (a * w) / 2, 0, z + (b * d) / 2);
    B.solid(w, d, x, z, h);
  };

  // Máy lạnh, ống dẫn, lan can và ăng-ten trên mái
  function roofKit(x, z, w, d, y) {
    for (let i = 0; i < 3; i++) { const px = x + w * 0.02 + i * 1.5, pz = z + d * 0.28; if (px > x + w / 2 - 1) break; B.box('#d3d6d3', 1.1, 0.95, 0.8, px, y, pz); B.add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 14), '#59605f', px, y + 0.5, pz + 0.41, Math.PI / 2); }
    B.box('#9a9d9c', w * 0.5, 0.18, 0.18, x, y + 0.2, z + d * 0.12); B.cyl('#9a9d9c', 0.05, 0.05, 3.2, x - w * 0.38, y, z - d * 0.36, 6); for (const k of [2, 2.5, 3]) B.box('#9a9d9c', 1.3 - k * 0.25, 0.05, 0.05, x - w * 0.38, y + k, z - d * 0.36);
    for (const [len, ox, oz, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, 0], [d, w / 2, 0, 1], [d, -w / 2, 0, 1]]) B.box('#b9bbb6', ry ? 0.16 : len, 0.55, ry ? len : 0.16, x + ox, y - 0.05, z + oz);
  }
  // --- Mặt đất ---
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), grainy(new THREE.MeshStandardMaterial({ color: '#b9b4a8', roughness: 1 })));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = canvasTexture(lite ? 2048 : 4096, lite ? 2048 : 4096, (g, S) => {
    const u = S / 160, X = (v) => (v + 80) * u;
    g.fillStyle = '#c4beb1'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(80,70,60,.13)'; g.lineWidth = 0.05 * u;
    for (let x = -80; x < 80; x += 2) for (let z = -80; z < 80; z += 2) { const v = R(); g.fillStyle = v < 0.5 ? `rgba(70,55,40,${v * 0.13})` : `rgba(255,250,235,${(v - 0.5) * 0.24})`; g.fillRect(X(x), X(z), 2 * u, 2 * u); }
    for (let i = -80; i < 80; i += 2) { g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i), S); g.moveTo(0, X(i)); g.lineTo(S, X(i)); g.stroke(); }
    const area = (c, x, z, w, d) => { g.fillStyle = c; g.fillRect(X(x - w / 2), X(z - d / 2), w * u, d * u); };
    area('#d8c49c', -42, -25, 40, 23); area('#8fae62', -44, 50, 60, 44); area('#d9d2c2', -34, 50, 48, 5);
    area('#93b566', 23, 51, 25, 27); area('#dcc69a', 17, 47, 9, 9); area('#9dbb74', 48, -24, 34, 7);
    area('#4a4d55', 0, 0, 160, 12); area('#4a4d55', 0, 0, 12, 160);
    g.fillStyle = '#e9e7df';
    for (let i = -80; i < 80; i += 5) if (Math.abs(i + 1) > 14) { g.fillRect(X(i), X(-0.1), 2.6 * u, 0.2 * u); g.fillRect(X(-0.1), X(i), 0.2 * u, 2.6 * u); }
    for (let i = -5.4; i < 5.6; i += 1.2) for (const s of [-9.5, 6.5]) { g.fillRect(X(s), X(i), 3 * u, 0.62 * u); g.fillRect(X(i), X(s), 0.62 * u, 3 * u); }
    for (const a of [1, -1]) { g.save(); g.translate(X(0), X(0)); g.rotate((a * Math.PI) / 4); for (let i = -7; i < 7; i += 1.2) g.fillRect(i * u, -1.5 * u, 0.6 * u, 3 * u); g.restore(); }
    // vết vá, vết bánh xe, nắp cống, vạch dừng
    for (let i = 0; i < 46; i++) { const p = R() * 150 - 75, o = R() * 9 - 5, w = 1 + R() * 3, d = 0.6 + R() * 1.6; g.fillStyle = `rgba(${R() < 0.5 ? '20,22,28' : '120,122,128'},.14)`; if (i % 2) g.fillRect(X(p), X(o), w * u, d * u); else g.fillRect(X(o), X(p), d * u, w * u); }
    g.fillStyle = 'rgba(18,20,26,.1)'; for (const o of [-3.9, -2.3, 2, 3.6]) { g.fillRect(0, X(o), S, 0.35 * u); g.fillRect(X(o), 0, 0.35 * u, S); }
    for (const [x, z] of [[-30, 2], [24, -4], [47, 3], [-58, -3], [3, 28], [-3, 52], [4, -30], [-2, -55]]) { g.fillStyle = '#34363c'; g.beginPath(); g.arc(X(x), X(z), 0.45 * u, 0, 7); g.fill(); g.strokeStyle = '#6d7078'; g.lineWidth = 0.05 * u; for (const r of [0.4, 0.27, 0.14]) { g.beginPath(); g.arc(X(x), X(z), r * u, 0, 7); g.stroke(); } }
    g.fillStyle = '#e9e7df'; for (const s of [-1, 1]) { g.fillRect(X(s * 11.2 - 0.2), X(s < 0 ? 0.2 : -5.8), 0.4 * u, 5.6 * u); g.fillRect(X(s < 0 ? -5.8 : 0.2), X(s * 11.2 - 0.2), 5.6 * u, 0.4 * u); }
    g.strokeStyle = '#e0b838'; g.lineWidth = 0.42 * u;
    for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(X(s * 80), X(t * 7)); g.lineTo(X(s * 11), X(t * 7)); g.moveTo(X(t * 7), X(s * 80)); g.lineTo(X(t * 7), X(s * 11)); g.stroke(); }
    g.fillStyle = 'rgba(120,85,10,.5)'; if (!lite) for (const t of [-1, 1]) for (let i = -80; i < 80; i += 0.3) if (Math.abs(i) > 11) for (const o of [-0.1, 0.1]) { g.fillRect(X(i), X(t * 7 + o - 0.04), 0.08 * u, 0.08 * u); g.fillRect(X(t * 7 + o - 0.04), X(i), 0.08 * u, 0.08 * u); }
  });
  road.anisotropy = 8;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grainy(new THREE.MeshStandardMaterial({ map: road, roughness: 0.92 })));
  plane.rotation.x = -Math.PI / 2; plane.position.y = 0.02; plane.receiveShadow = true; scene.add(plane);

  // Bó vỉa dọc hai bên đường
  for (const s of [-1, 1]) for (const t of [-1, 1]) for (let i = 0; i < 17; i++) { const c = s * (12.6 + i * 4); B.box(i % 2 ? '#d5d1c6' : '#cbc7bb', 3.94, 0.13, 0.26, c, 0, t * 6.08); B.box(i % 2 ? '#d5d1c6' : '#cbc7bb', 0.26, 0.13, 3.94, t * 6.08, 0, c); }

  // --- Trường học (nơi có lớp học) ---
  B.at(-42, -44, 0, () => {
    B.walls(F[3], 38, 11, 13, 0, 0); B.box('#7d5a4a', 39, 0.6, 14, 0, 11, 0); B.solid(38, 13, 0, 0, 11);
    B.walls(F[3], 9, 15, 4, 0, 5.5); B.box('#7d5a4a', 10, 0.6, 5, 0, 15, 5.5); B.solid(9, 4, 0, 5.5, 15);
    B.box('#5b3f34', 4.4, 3.4, 0.3, 0, 0, 7.55); B.box('#9fc4d4', 1.9, 2.9, 0.1, -1, 0.1, 7.75); B.box('#9fc4d4', 1.9, 2.9, 0.1, 1, 0.1, 7.75);
    B.box('#e8e2d4', 6, 0.35, 2.6, 0, 3.6, 8.6); for (const s of [-2.6, 2.6]) B.cyl('#e8e2d4', 0.14, 0.14, 3.6, s, 0, 9.6);
    sign('がっこう', 5.4, 1.3, 0, 4.8, 7.6, 0, { bg: '#1f2a4d', fg: '#fff' });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshBasicMaterial({ map: canvasTexture(256, 256, (g) => {
      g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1f2a4d'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 119, 0, 7); g.stroke();
      g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 128); g.lineTo(176, 156); g.stroke();
      for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate((i * Math.PI) / 6); g.fillStyle = '#1f2a4d'; g.fillRect(-3, -102, 6, 14); g.restore(); }
    }) }));
    clock.position.set(-42, 12.6, -44 + 7.62); scene.add(clock);
  });
  for (const [x, w] of [[-55, 18], [-29, 18]]) { B.box('#d9d0bd', w, 1.1, 0.4, x, 0, -13.5); B.solid(w, 0.4, x, -13.5, 1.1); }
  for (const x of [-46, -38]) B.box('#a8705a', 0.9, 2.2, 0.9, x, 0, -13.5);

  // --- Công ty điện tử, đại học, ga ---
  B.at(20, -21, 0, () => {
    tower(4, 15, 40, 12, 0, 0); sign('ほしぞらでんき', 13, 2.6, 0, 6, 6.06, 0, { bg: '#4b4fae', fg: '#fff' });
    B.box('#2b2d42', 5, 3, 0.2, 0, 0, 6.05);
    sign('でんき', 2.2, 8, -7.56, 17, 4, -Math.PI / 2, { bg: '#f0b63c', fg: '#22223b', vertical: true });
  });
  const screenCanvas = canvasTexture(512, 320, () => {});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 6.5), new THREE.MeshBasicMaterial({ map: screenCanvas })); screen.position.set(12.42, 14, -21); screen.rotation.y = -Math.PI / 2; scene.add(screen);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 7.2), screen.material); led.position.set(20, 12.6, -14.86); scene.add(led); B.box('#1c1f2a', 13.4, 7.8, 0.12, 20, 8.7, -14.98);
  B.at(LED_SPOT.x, LED_SPOT.z, 0, () => { B.box('#2b2d42', 0.9, 1.05, 0.5, 0, 0, 0); B.add(new THREE.BoxGeometry(1.1, 0.08, 0.7), '#e2492f', 0, 1.12, 0, 0.35); B.solid(0.9, 0.5, 0, 0, 1.2); sign('テレビ', 0.8, 0.36, 0, 0.7, 0.26, 0, { bg: '#fff', fg: '#e2492f' }); });
  const ads = [['こんにちは', 'Xin chào'], ['はじめまして', 'Rất vui được gặp'], ['わたしは がくせいです', 'Tôi là sinh viên'], ['どうぞ よろしく', 'Mong được giúp đỡ']];
  let ad = -1;
  anim.push((dt, t) => {
    const i = Math.floor(t / 4) % ads.length; if (i === ad) return; ad = i;
    const g = screenCanvas.image.getContext('2d'), gr = g.createLinearGradient(0, 0, 512, 320);
    const [a, b] = [['#e2492f', '#f0b63c'], ['#1f2a4d', '#4b7fd1'], ['#2c7a5b', '#a8cf6a'], ['#8a3a78', '#f4a3b5']][i];
    gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#fff'; g.textAlign = 'center'; let s = 84; do { g.font = `700 ${s}px ${JP}`; s -= 2; } while (g.measureText(ads[i][0]).width > 470);
    g.fillText(ads[i][0], 256, 170); g.font = '500 32px "Be Vietnam Pro", sans-serif'; g.fillText(ads[i][1], 256, 236); screenCanvas.needsUpdate = true;
  });
  B.at(48, -35, 0, () => {
    B.walls(F[2], 32, 13, 12, 0, 0); B.box('#6d4a3d', 33, 0.7, 13, 0, 13, 0); B.solid(32, 12, 0, 0, 13);
    B.walls(F[2], 7, 21, 4, 0, 5.5); B.roof('#4f6b63', 9, 5, 6, 0, 21, 5.5, 0.05); B.solid(7, 4, 0, 5.5, 21);
    B.box('#4a3229', 3.2, 3.6, 0.2, 0, 0, 7.55); sign('あおばだいがく', 6.4, 1.3, 0, 4.7, 7.62, 0, { bg: '#2f6b48', fg: '#fff' });
  });
  B.at(30, -61, 0, () => {
    B.box('#e4ded2', 28, 5.6, 7, 0, 0, 0); B.box('#39618f', 29.5, 0.7, 9, 0, 5.6, 0.4); B.solid(28, 7, 0, 0, 7);
    B.box('#24304a', 9, 3.6, 0.2, 0, 0, 3.52); for (const x of [-3, -1, 1, 3]) B.box('#c9ced6', 0.35, 1.1, 1.4, x, 0, 4.2);
    sign('えき', 6, 1.5, 0, 7.3, 4.7, 0, { bg: '#fff', fg: '#1f2a4d', border: '#2f6fb3' });
    sign('きっぷ', 3, 1, -9, 3.6, 3.55, 0, { bg: '#2f8f5b', fg: '#fff' }); for (const x of [-10, -8]) B.box('#5d6f86', 1.2, 2.3, 0.5, x, 0, 3.6);
  });
  // Đường tàu vòng quanh thành phố
  buildRailway(B); const train = createTrain(scene, glow); anim.push((dt) => train.update(dt));

  // --- Ngân hàng, bệnh viện ---
  B.at(20, 20, Math.PI, () => {
    B.walls(F[0], 15, 17, 12, 0, 0); B.box('#8d8f92', 15.6, 0.8, 12.6, 0, 17, 0); B.solid(15, 12, 0, 0, 17);
    for (const x of [-5.5, -2.8, 2.8, 5.5]) B.cyl('#efe9da', 0.45, 0.5, 5, x, 0, 6.9, 14);
    B.box('#efe9da', 14.5, 1.2, 2, 0, 5, 6.6); B.box('#3d3226', 3, 3.4, 0.2, 0, 0, 6.1); sign('ぎんこう', 6, 1, 0, 5.6, 7.62, 0, { bg: '#8a6a2a', fg: '#fff' });
  });
  B.at(48, 31, Math.PI, () => {
    B.walls(F[3], 28, 17, 14, 0, 0); B.box('#cfd6d8', 28.6, 0.7, 14.6, 0, 17, 0); B.solid(28, 14, 0, 0, 17);
    B.box('#7ec3cc', 7, 3.4, 0.2, 0, 0, 7.05); B.box('#f5f7f7', 9, 0.4, 3.2, 0, 3.8, 8.4); for (const x of [-4, 4]) B.cyl('#dfe5e6', 0.16, 0.16, 3.8, x, 0, 9.6);
    sign('にじいろびょういん', 11, 1.5, 0, 5.4, 7.1, 0, { bg: '#2f9aa8', fg: '#fff' });
    B.box('#2f9aa8', 1, 3.4, 0.25, 0, 11.5, 7.05); B.box('#2f9aa8', 3.4, 1, 0.25, 0, 12.7, 7.05);
  });

  // --- Dãy cửa hàng phía tây nam ---
  B.at(-19, 19, Math.PI, () => {
    B.box('#eef0ec', 14, 4.6, 10, 0, 0, 0); B.box('#39a07a', 14.2, 1.2, 10.2, 0, 3.7, 0); B.box('#f0b63c', 14.25, 0.25, 10.25, 0, 3.5, 0); B.solid(14, 10, 0, 0, 5);
    sign('コンビニ', 6, 1.1, 0, 4.3, 5.14, 0, { bg: '#39a07a', fg: '#fff' });
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 2.9), new THREE.MeshBasicMaterial({ map: canvasTexture(512, 128, (g) => {
      g.fillStyle = '#fff6da'; g.fillRect(0, 0, 512, 128); const c = ['#e2492f', '#f0b63c', '#39a07a', '#4b7fd1', '#f4a3b5', '#fff'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { g.fillStyle = c[(i * 5 + r * 3) % 6]; g.fillRect(8 + i * 12.6, 34 + r * 32, 9, 20); }
      g.fillStyle = '#3b4652'; for (const x of [0, 126, 236, 270, 380, 508]) g.fillRect(x, 0, 4, 128); g.fillStyle = 'rgba(190,225,240,.35)'; g.fillRect(238, 0, 34, 128);
    }) }));
    inside.position.set(-19, 1.75, 13.94); inside.rotation.y = Math.PI; scene.add(inside);
  });
  const shop = (x, name, cloth, wood, sub) => B.at(x, 19, Math.PI, () => {
    B.box(wood, 8.6, 3.6, 9, 0, 0, 0); B.box('#e9dfc8', 8.2, 2.2, 7.6, 0, 3.6, -0.4); B.roof('#46505e', 11, 2.4, 10.8, 0, 5.8, -0.2, 0.3); B.roof('#46505e', 9.8, 0.9, 2.4, 0, 3.3, 5, 0.6);
    B.solid(8.6, 9, 0, 0, 7); B.box('#ffdf9e', 5.6, 2.5, 0.1, 0, 0.3, 4.5); for (let i = -2; i <= 2; i++) B.box(wood, 0.12, 2.6, 0.14, i * 1.4, 0.2, 4.55);
    [...name].forEach((c, i, a) => sign(c, 1.05, 1, (i - (a.length - 1) / 2) * 1.12, 2.65, 4.95, 0, { bg: cloth, fg: '#fff' }));
    sign(sub, 0.9, 2.8, 3.95, 5, 4.7, 0, { bg: '#fffaf0', fg: cloth, vertical: true, border: cloth });
    for (const s of [-3.7, 3.4]) { const L = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshStandardMaterial({ color: '#e0432c', emissive: '#ff5a30', emissiveIntensity: 0.3 })); L.scale.y = 1.25; L.position.set(s, 2.2, 5.2).applyMatrix4(B.m); scene.add(L); glow.push(L.material); }
  });
  shop(-34, 'ラーメン', '#c8402f', '#6a4632', 'おいしい'); shop(-45, 'すし', '#1f3f73', '#83583c', 'さかな'); shop(-56, 'おちゃ', '#3f7a45', '#5b4030', 'あまい');
  B.at(-17, -20, 0, () => { tower(0, 11, 24, 12, 0, 0); sign('カラオケ', 2.2, 8, 5.56, 13, 3.5, Math.PI / 2, { bg: '#d6336c', fg: '#fff', vertical: true }); sign('きっさてん', 8, 1.5, 0, 4.2, 6.06, 0, { bg: '#5b3a29', fg: '#ffe9c4' }); B.box('#ffdf9e', 7, 2.6, 0.1, 0, 0.4, 6.02); });
  B.at(-64, 19, 0, () => tower(5, 6, 13, 9, 0, 0));

  // --- Đền thờ, công viên ---
  const torii = (x, z, s) => B.at(x, z, Math.PI / 2, () => {
    for (const k of [-1, 1]) { B.cyl('#cf4128', 0.24 * s, 0.3 * s, 5 * s, k * 2.1 * s, 0, 0, 12); B.cyl('#2b2a2e', 0.36 * s, 0.36 * s, 0.5 * s, k * 2.1 * s, 0, 0, 12); B.solid(0.7 * s, 0.7 * s, k * 2.1 * s, 0, 5); }
    B.box('#cf4128', 5.4 * s, 0.36 * s, 0.32 * s, 0, 3.7 * s, 0); B.box('#cf4128', 6.4 * s, 0.4 * s, 0.5 * s, 0, 4.85 * s, 0); B.box('#2b2a2e', 6.9 * s, 0.22 * s, 0.66 * s, 0, 5.25 * s, 0);
    B.box('#2b2a2e', 0.7 * s, 0.8 * s, 0.2 * s, 0, 4.05 * s, 0);
  });
  torii(-14, 50, 1.25); torii(-24, 50, 0.9); torii(-38, 50, 0.9);
  B.at(-62, 50, Math.PI / 2, () => {
    B.box('#b3ab9a', 15, 0.7, 11, 0, 0, 0); for (let i = 0; i < 3; i++) B.box('#c4bcab', 5, 0.22 * (3 - i), 0.5, 0, 0, 5.8 + i * 0.5);
    B.box('#efe6d2', 9.5, 3.6, 6.5, 0, 0.7, -0.6); for (const x of [-5.4, -1.8, 1.8, 5.4]) B.cyl('#b83a26', 0.2, 0.2, 3.7, x, 0.7, 3.4);
    B.box('#7a3a28', 3, 2.8, 0.1, 0, 0.7, 2.68); B.roof('#3f5a56', 16.5, 4.2, 12.5, 0, 4.3, 0, 0.32); B.box('#2b3a38', 6, 0.5, 0.7, 0, 8.4, 0); B.solid(15, 11, 0, 0, 9);
    B.ball('#c99a2e', 0.4, 0, 4, 3.6); B.box('#6a4632', 2, 0.8, 0.9, 0, 0.7, 4.4);
  });
  B.at(-60, 33.5, 0, () => { for (let i = 0; i < 4; i++) { const s = 1 - i * 0.14, y = 0.6 + i * 4; B.box('#b83a26', 4.6 * s, 2.9, 4.6 * s, 0, y, 0); B.box('#efe6d2', 4.65 * s, 1.5, 3.2 * s, 0, y + 0.7, 0); B.roof('#3f5a56', 9.4 * s, 1.7, 9.4 * s, 0, y + 2.6, 0, 0.42); } B.box('#b3ab9a', 7, 0.6, 7, 0, 0, 0); B.cyl('#c99a2e', 0.06, 0.16, 4, 0, 16.8, 0); B.solid(7, 7, 0, 0, 20); });
  for (const x of [-19, -30, -44, -50]) for (const z of [46.2, 53.8]) {
    B.box('#9c988d', 0.8, 0.3, 0.8, x, 0, z); B.cyl('#a8a498', 0.18, 0.24, 1.1, x, 0.3, z, 8); B.box('#b1ada1', 0.7, 0.6, 0.7, x, 1.4, z); B.roof('#8f8b80', 1.2, 0.5, 1.2, x, 2, z, 0.1); B.solid(0.8, 0.8, x, z, 2);
    const m = new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffb648', emissiveIntensity: 0 }); const L = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.5), m); L.position.set(x, 1.72, z); scene.add(L); glow.push(m);
  }
  const rip = canvasTexture(128, 128, (g) => { const d = g.createImageData(128, 128), W = (x, y) => Math.sin((x * 3 + y) * 0.0491) + Math.sin((x - y * 2) * 0.0982) + Math.sin((x * 2 + y * 5) * 0.0491) * 0.6; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4; d.data[i] = 128 + (W(x + 1, y) - W(x - 1, y)) * 190; d.data[i + 1] = 128 + (W(x, y + 1) - W(x, y - 1)) * 190; d.data[i + 2] = 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }); rip.colorSpace = THREE.NoColorSpace; rip.wrapS = rip.wrapT = THREE.RepeatWrapping; rip.repeat.set(1.3, 1.3); anim.push((dt) => { rip.offset.x += dt * 0.02; rip.offset.y += dt * 0.013; });
  const water = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshStandardMaterial({ color: '#2f7688', roughness: 0.06, metalness: 0.45, normalMap: rip, normalScale: new THREE.Vector2(0.1, 0.1) })); water.rotation.x = -Math.PI / 2; water.position.set(-34, 0.06, 63); scene.add(water); B.solid(9.4, 9.4, -34, 63, 0.6);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; B.ball(i % 2 ? '#8e8a80' : '#a39f94', 0.5 + R() * 0.3, -34 + Math.cos(a) * 5.7, 0.1, 63 + Math.sin(a) * 5.7, 0.7, 0); }
  // cầu trượt, xích đu, ghế
  B.box('#3f86c9', 1.1, 0.12, 4.4, 27, 1.1, 44, 0); B.flat.pop(); B.add(new THREE.BoxGeometry(1.1, 0.12, 4.4), '#f0b63c', 27, 1.15, 45, 0.5);
  for (const k of [-0.5, 0.5]) for (const z of [42, 43]) B.cyl('#d23b32', 0.07, 0.07, 2.6, 27 + k, 0, z, 8); B.box('#d23b32', 1.2, 0.12, 1.2, 27, 2.2, 42.5); B.solid(1.4, 5.4, 27, 44.6, 2.6);
  for (const x of [20, 25]) for (const z of [57, 59]) B.add(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), '#3f86c9', x, 1.55, z, z === 57 ? 0.3 : -0.3); B.box('#3f86c9', 5.2, 0.12, 0.12, 22.5, 3, 58);
  for (const x of [21.6, 23.4]) { B.box('#5b4030', 0.7, 0.08, 0.35, x, 0.7, 58); for (const k of [-0.3, 0.3]) B.box('#777', 0.03, 2.3, 0.03, x + k, 0.75, 58); } B.solid(5, 1, 22.5, 58, 3);

  // --- Nhà ở và vòng nhà bao quanh ---
  for (const [x, z] of [[41, 50], [51, 50], [61, 50], [41, 61], [51, 61], [61, 61]]) B.at(x, z, z < 55 ? Math.PI : 0, () => {
    const c = ['#efe6d2', '#d9c9b0', '#e7ddd0', '#cdd3cf'][Math.floor(R() * 4)], r = ['#46505e', '#6b4438', '#3f5a56'][Math.floor(R() * 3)];
    B.box(c, 8, 3.2, 7, 0, 0, 0); B.box(c, 6.4, 2.6, 5.6, 0, 3.2, 0); B.roof(r, 9.6, 1, 8.6, 0, 3.1, 0, 0.7); B.roof(r, 8, 2, 7.2, 0, 5.8, 0, 0.25); B.box('#6a4632', 1.3, 2.3, 0.12, -1.6, 0, 3.52); B.box('#a7cbd8', 2.4, 1.4, 0.1, 1.4, 1, 3.52); B.box('#a7cbd8', 3.4, 1.1, 0.1, 0, 4.1, 2.82); B.solid(8, 7, 0, 0, 7);
  });
  tower(2, 8, 20, 12, 64.5, -19); tower(1, 9, 16, 9, 63, -55); tower(5, 11, 14, 8, -62, -59); tower(0, 12, 19, 8, -30, -61); tower(3, 10, 12, 8, -47, -61);
  const ring = lite ? 11 : 9.5;
  for (let side = 0; side < 4; side++) for (let row = 0; row < 2; row++) for (let p = -96; p <= 96; p += ring + R() * 3) {
    if (side !== 0 && Math.abs(p) < 13 && row === 0) continue;
    const off = 88 + row * 16, w = 8 + R() * 4, h = (row ? 20 : 9) + R() * (row ? 26 : 13), mi = Math.floor(R() * 6);
    B.at(0, 0, [Math.PI, 0, Math.PI / 2, -Math.PI / 2][side], () => { B.walls(F[mi], w, h, 10, p, off); B.box('#8d8f92', w + 0.2, 0.4, 10.2, p, h, off); if (!lite) roofKit(p, off, w, 10, h + 0.4); });
  }
  // Tháp giàn thép tưởng tượng: ba chân, thân màu chàm và san hô
  B.at(92, 104, 0, () => {
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; for (let k = 0; k < 10; k++) { const r = 12 * (1 - k / 10) ** 1.7 + 1, r2 = 12 * (1 - (k + 1) / 10) ** 1.7 + 1, y = k * 7; const p = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), q = new THREE.Vector3(Math.cos(a) * r2, y + 7, Math.sin(a) * r2), d = q.clone().sub(p); const g = new THREE.CylinderGeometry(0.6, 0.75, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); B.add(g, k % 4 < 2 ? '#3b5aa8' : '#f2ede2', (p.x + q.x) / 2, y + 3.5, (p.z + q.z) / 2); if (k < 8) B.add(new THREE.TorusGeometry(r, 0.22, 4, 3), '#5a78c0', 0, y, 0, Math.PI / 2); } }
    B.cyl('#ee7f62', 6, 4.5, 3, 0, 36, 0, 16); B.cyl('#ee7f62', 3, 2.2, 2.4, 0, 58, 0, 16); B.cyl('#f2ede2', 0.2, 0.5, 18, 0, 70, 0, 6);
  });
  // Núi phủ tuyết ở xa
  const mg = new THREE.ConeGeometry(150, 105, 48, 12, true), mp = mg.attributes.position, mc = new Float32Array(mp.count * 3), col = new THREE.Color();
  for (let i = 0; i < mp.count; i++) { const h = (mp.getY(i) + 52.5) / 105, a = Math.atan2(mp.getZ(i), mp.getX(i)), k = h ** 1.0; const s = 1 - 0.28 * Math.sin(Math.PI * k); mp.setX(i, mp.getX(i) * s + (h > 0.98 ? Math.cos(a) * 9 : 0)); mp.setZ(i, mp.getZ(i) * s); col.set(h + Math.sin(a * 7) * 0.05 > 0.66 ? '#f4f7fb' : '#7f95b8').toArray(mc, i * 3); }
  mg.setAttribute('color', new THREE.BufferAttribute(mc, 3)); const mount = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); mount.position.set(-190, 46, -330); scene.add(mount);

  // --- Cây hoa anh đào ---
  const trees = [[-60, -17], [-52, -17], [-32, -17], [-25, -17], [-60, -33], [-24, -33], [-12.5, 34], [-12.5, 42], [-12.5, 58], [-12.5, 66], [-26, 40], [-38, 40], [-48, 38], [-26, 58], [-46, 62], [-54, 66], [-20, 64], [-44, 30], [34, 40], [34, 50], [34, 62], [13, 38], [13, 60], [33, -24], [40, -20], [55, -20], [62, -26], [13, -32.5], [13, -50], [-13, -40], [-13, -52], [-13, -64]];
  const blossoms = [], q = new THREE.Quaternion();
  for (const [x, z] of trees) {
    const s = 0.85 + R() * 0.45; B.cyl('#5d4038', 0.14 * s, 0.28 * s, 2.8 * s, x, 0, z, 7); B.add(new THREE.CylinderGeometry(0.07, 0.13, 1.8 * s, 5), '#5d4038', x + 0.5 * s, 2.8 * s, z, 0, 0, -0.7); B.add(new THREE.CylinderGeometry(0.07, 0.13, 1.8 * s, 5), '#5d4038', x - 0.5 * s, 2.7 * s, z, 0, 0, 0.7); B.solid(0.7, 0.7, x, z, 3);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(); B.add(new THREE.CylinderGeometry(0.03, 0.08, 1.7 * s, 6), '#5d4038', x + Math.cos(a) * 0.7 * s, 3.5 * s, z + Math.sin(a) * 0.7 * s, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); const g = new THREE.CylinderGeometry(0.05, 0.13, 0.7, 6); B.add(g, '#5d4038', x + Math.cos(a) * 0.32, 0.12, z + Math.sin(a) * 0.32, -Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1); }
    for (let i = 0; i < (lite ? 16 : 46); i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 2.2 * s; blossoms.push(new THREE.Matrix4().compose(new THREE.Vector3(x + Math.cos(a) * r, (3.4 + R() * 1.7 - r * 0.25) * s, z + Math.sin(a) * r), q.clone().setFromEuler(new THREE.Euler(R() * 3, R() * 3, 0)), new THREE.Vector3(1, 0.8, 1).multiplyScalar((lite ? 0.5 + R() * 0.45 : 0.32 + R() * 0.38) * s))); }
  }
  const leaf = new THREE.InstancedMesh(puff(1), foliage(), blossoms.length);
  blossoms.forEach((m, i) => { leaf.setMatrixAt(i, m); leaf.setColorAt(i, col.set(['#f8c1d0', '#f4a9c0', '#fbd9e2', '#f7b7c9'][i % 4])); }); leaf.castShadow = true; leaf.receiveShadow = true; scene.add(leaf);

  // Cánh hoa rụng, cỏ, bụi cây
  const scatter = (geo, mat, list, colors) => { const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach(([x, y, z, sx, sy, r], i) => { o.position.set(x, y, z); o.scale.set(sx, sy, sx); o.rotation.y = r; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(colors[i % colors.length])); }); m.receiveShadow = true; scene.add(m); return m; };
  const fallen = []; for (const [x, z] of trees) for (let i = 0; i < (lite ? 14 : 55); i++) { const a = R() * 6.28, r = 0.4 + Math.sqrt(R()) * 3.6; fallen.push([x + Math.cos(a) * r, 0.035, z + Math.sin(a) * r, 0.6 + R() * 0.7, 1, R() * 6]); }
  scatter(new THREE.CircleGeometry(0.075, 5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1 }), fallen, ['#f9c6d4', '#f5aec3', '#fde3ea']);
  const blades = []; for (let i = 0; i < (lite ? 1400 : 6500); i++) { const park = i % 3 === 0, x = park ? 11.5 + R() * 23 : -72 + R() * 58, z = park ? 39 + R() * 25 : 29 + R() * 42; if ((!park && (Math.abs(z - 50) < 3 || Math.hypot(x + 34, z - 63) < 6.4 || (x < -52 && z > 41 && z < 59))) || (park && x < 21.8 && z > 42 && z < 52)) continue; blades.push([x, 0, z, 0.7 + R() * 0.8, 0.5 + R(), R() * 6]); }
  const tuft = new THREE.BufferGeometry(), tv = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, c = Math.cos(a), q = Math.sin(a); tv.push(c * 0.02 - q * 0.02, 0, q * 0.02 + c * 0.02, c * 0.02 + q * 0.02, 0, q * 0.02 - c * 0.02, c * 0.11, 0.2 + (i % 2) * 0.07, q * 0.11); const n = tv.length - 9; tv.push(...tv.slice(n + 3, n + 6), ...tv.slice(n, n + 3), ...tv.slice(n + 6, n + 9)); } tuft.setAttribute('position', new THREE.Float32BufferAttribute(tv, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(tv.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  scatter(tuft, new THREE.MeshStandardMaterial({ roughness: 1 }), blades, ['#7da352', '#8fb45f', '#6c9447', '#a3bf6d']);
  const shrubs = [], shrub = (x, z, s = 1) => { for (let i = 0; i < 4; i++) shrubs.push([x + (R() - 0.5) * 0.8 * s, 0.35 * s, z + (R() - 0.5) * 0.4 * s, (0.4 + R() * 0.15) * s, (0.4 + R() * 0.12) * s, R() * 6]); };
  for (let x = -60; x < -24; x += 1.3) if (Math.abs(x + 42) > 6) shrub(x, -35.9); for (let x = 34; x < 63; x += 1.4) if (Math.abs(x - 48) > 5.5) shrub(x, -28.2); for (let x = 36; x < 61; x += 1.4) if (Math.abs(x - 48) > 6) shrub(x, 23.1);
  // Bồn cây trên vỉa hè
  for (let i = -55; i <= 55; i += 22) for (const s of [-7.9, 7.9]) for (const [x, z, w, d] of [[i, s, 2.4, 0.7], [s, i, 0.7, 2.4]]) { B.box('#8d7a68', w, 0.42, d, x, 0, z); B.box('#a8937e', w + 0.1, 0.08, d + 0.1, x, 0.42, z); B.box('#4d3a2c', w - 0.12, 0.02, d - 0.12, x, 0.49, z); B.solid(w, d, x, z, 0.8); for (const k of [-0.75, 0, 0.75]) shrubs.push([x + (w > d ? k : 0), 0.62, z + (w > d ? 0 : k), 0.36, 0.34, R() * 6]); for (let f = 0; f < 5; f++) B.ball(['#e2492f', '#f0b63c', '#ffffff'][f % 3], 0.07, x + (R() - 0.5) * w * 0.8, 0.9, z + (R() - 0.5) * d * 0.7); }
  scatter(puff(1), foliage(), shrubs, ['#4f7f45', '#5c8d4c', '#456f3d']).castShadow = true;
  // Xe đạp, cờ quảng cáo, thùng rác, hộp thư
  const bike = (x, z, ry, c) => B.at(x, z, ry, () => { for (const k of [-0.52, 0.52]) { B.add(new THREE.TorusGeometry(0.32, 0.03, 6, 20), '#26282d', k, 0.35, 0); B.add(new THREE.TorusGeometry(0.28, 0.012, 4, 20), '#c5c9cc', k, 0.35, 0); for (let i = 0; i < 4; i++) B.add(new THREE.BoxGeometry(0.56, 0.008, 0.008), '#c5c9cc', k, 0.35, 0, 0, 0, (i * Math.PI) / 4); } B.add(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 6), c, 0.14, 0.52, 0, 0, 0, -0.95); B.add(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 6), c, -0.14, 0.56, 0, 0, 0, 0.2); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6), c, 0.44, 0.6, 0, 0, 0, 0.25); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 6), c, -0.3, 0.34, 0, 0, 0, Math.PI / 2); B.box('#2c211d', 0.26, 0.06, 0.14, -0.2, 0.82, 0); B.box('#2c211d', 0.04, 0.04, 0.5, 0.37, 0.9, 0); B.box('#b9a27c', 0.28, 0.22, 0.32, 0.6, 0.68, 0); });
  bike(-12.9, 12.9, 0.3, '#3f86c9'); bike(-14.7, 12.8, 0.25, '#e2492f'); bike(-24.4, 12.8, 0.3, '#39a07a'); bike(52, -26, 1.4, '#f0b63c'); bike(53.4, -26, 1.45, '#3f86c9'); bike(36, -54.5, 1.5, '#e2492f'); bike(37.2, -54.5, 1.5, '#4b4fae');
  const flag = (t, x, z, bg) => { B.cyl('#d9dcdd', 0.025, 0.025, 2.9, x, 0, z, 6); B.box('#55595f', 0.4, 0.1, 0.4, x, 0, z); B.box('#d9dcdd', 0.74, 0.03, 0.03, x - 0.35, 2.8, z); for (const ry of [0, Math.PI]) sign(t, 0.68, 2.1, x - 0.36, 1.7, z + (ry ? -0.012 : 0.012), ry, { bg, fg: '#fff', vertical: true }); };
  flag('ラーメン', -30.4, 12.2, '#c8402f'); flag('おいしい', -38.6, 12.2, '#d07a1f'); flag('すし', -49.6, 12.2, '#1f3f73'); flag('おちゃ', -60.4, 12.2, '#3f7a45');
  for (const [x, z] of [[-25.9, 13.4], [14.6, -56], [30.4, 46], [-15, 45]]) for (const [k, c] of [[0, '#4b7fd1'], [0.62, '#39a07a']]) { B.round(c, 0.52, 0.9, 0.5, 0.07, x + k, 0, z); B.box('#22252c', 0.3, 0.12, 0.03, x + k, 0.66, z - 0.26); B.box('#22252c', 0.3, 0.12, 0.03, x + k, 0.66, z + 0.25); }
  B.round('#d13c23', 0.7, 1.1, 0.6, 0.12, 12.2, 0.35, 10.8); B.box('#8d2a18', 0.2, 0.4, 0.2, 12.2, 0, 10.8); B.box('#22252c', 0.44, 0.06, 0.03, 12.2, 1.12, 10.5); B.solid(0.8, 0.7, 12.2, 10.8, 1.5);

  // --- Đồ đạc đường phố ---
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd58a', emissiveIntensity: 0 }); glow.push(bulb);
  const lamps = []; for (let i = -66; i <= 66; i += 22) if (Math.abs(i) > 11) for (const s of [-8.2, 8.2]) { lamps.push([i, s]); lamps.push([s, i]); }
  const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 10, 8), bulb, lamps.length);
  lamps.forEach(([x, z], i) => { B.cyl('#3c4350', 0.07, 0.11, 4.4, x, 0, z, 8); B.box('#3c4350', 0.7, 0.1, 0.7, x, 4.8, z); B.solid(0.3, 0.3, x, z, 4); bi.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 4.62, z)); }); scene.add(bi);
  // Quầng sáng quanh đèn và vệt sáng dưới đất vào ban đêm
  const gt = glowTexture(), halo = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap(([x, z]) => [x, 4.55, z]), 3)), new THREE.PointsMaterial({ map: gt, color: '#ffcf8a', size: 5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gt, color: '#e09a4c', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), lamps.length); lamps.forEach(([x, z], i) => pool.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.06, z))); scene.add(halo, pool);
  const vend = (x, z, ry, c) => B.at(x, z, ry, () => {
    B.box(c, 1.2, 2, 0.8, 0, 0, 0); B.solid(1.2, 0.9, 0, 0, 2);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.1), new THREE.MeshBasicMaterial({ map: canvasTexture(128, 144, (g) => { g.fillStyle = '#f7fbff'; g.fillRect(0, 0, 128, 144); const k = ['#e2492f', '#f0b63c', '#39a07a', '#4b7fd1', '#6b3f2a']; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { g.fillStyle = k[(i + r * 2) % 5]; g.beginPath(); g.roundRect(7 + i * 20, 10 + r * 46, 14, 28, 5); g.fill(); g.fillStyle = '#c33'; g.fillRect(9 + i * 20, 42 + r * 46, 10, 4); } }) }));
    m.position.set(0, 1.3, 0.41).applyMatrix4(B.m); m.rotation.y = ry; scene.add(m);
  });
  vend(-27.2, 13.5, Math.PI, '#c8402f'); vend(-28.6, 13.5, Math.PI, '#2f6fb3'); vend(29, -13.4, 0, '#2f6fb3'); vend(13, -56, 0, '#c8402f'); vend(31.5, 38, 0, '#e8ebee');
  for (const [x, z, ry] of [[-52, -20, 0], [-32, -20, 0], [15, 54, Math.PI / 2], [30, 53, -Math.PI / 2], [-30, 56, Math.PI], [40, 12, 0]]) B.at(x, z, ry, () => { B.box('#8a5a3c', 2, 0.1, 0.6, 0, 0.5, 0); B.box('#8a5a3c', 2, 0.5, 0.08, 0, 0.7, -0.3); for (const k of [-0.8, 0.8]) B.box('#3c4350', 0.1, 0.5, 0.5, k, 0, 0); B.solid(2, 0.7, 0, 0, 1); });
  // cột điện và dây
  const wires = [];
  for (const x of [-64, -40, -16]) { B.cyl('#8a8478', 0.13, 0.2, 9, x, 0, 27, 8); B.box('#6e6a60', 2.4, 0.14, 0.14, x, 8.2, 27); B.cyl('#7d8387', 0.3, 0.3, 0.9, x + 0.4, 6.7, 27, 10); B.solid(0.5, 0.5, x, 27, 9); }
  for (const [a, b] of [[-64, -40], [-40, -16]]) for (const o of [-1, 0, 1]) for (let i = 0; i < 10; i++) for (const j of [i, i + 1]) { const t = j / 10; wires.push(a + (b - a) * t + o, 8.4 - Math.sin(Math.PI * t) * 1.1, 27); }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)), new THREE.LineBasicMaterial({ color: '#33363d' })));

  // --- Đèn giao thông, xe ---
  const lights = [];
  for (const [x, z, ry, axis] of [[-10.5, -10.5, Math.PI / 2 * 3, 'x'], [10.5, 10.5, Math.PI / 2, 'x'], [10.5, -10.5, Math.PI, 'z'], [-10.5, 10.5, 0, 'z']]) {
    B.cyl('#4b525e', 0.09, 0.12, 5, x, 0, z, 8); B.solid(0.4, 0.4, x, z, 5);
    B.at(x, z, ry, () => { B.box('#2a2f38', 2, 0.75, 0.4, 0, 4.9, 0); [['#39c98b', 'go'], ['#f0b63c', 'mid'], ['#e2492f', 'stop']].forEach(([c, k], i) => { const m = new THREE.MeshBasicMaterial({ color: c }); const o = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), m); o.position.set((i - 1) * 0.62, 5.27, 0.21).applyMatrix4(B.m); o.rotation.y = ry; scene.add(o); lights.push({ m, c: new THREE.Color(c), k, axis }); }); });
  }
  const cars = [];
  const taxis = [], signal = { x: 'go', z: 'stop' }, car = (c, axis, dir, off) => {
    const K = new Batch(), glassC = '#1d2935'; K.round(c, 1.86, 0.62, 4.2, 0.2, 0, 0.36, 0); K.round(glassC, 1.6, 0.72, 2.35, 0.24, 0, 0.88, -0.25); K.round(c, 1.5, 0.12, 1.75, 0.06, 0, 1.53, -0.3);
    for (const x of [-0.79, 0.79]) { K.box(c, 0.05, 0.62, 0.1, x, 0.92, -0.3); K.round(c, 0.2, 0.15, 0.12, 0.05, x * 1.24, 0.98, 0.72); K.box('#c9ccd0', 0.03, 0.04, 0.22, x * 1.185, 0.76, -0.05); K.box('#c9ccd0', 0.03, 0.04, 0.22, x * 1.185, 0.76, -1); K.box('#15171b', 0.02, 0.5, 0.02, x * 1.18, 0.42, -0.45); }
    K.box('#22252b', 1.88, 0.16, 4.1, 0, 0.3, 0); K.box('#22252b', 1.1, 0.16, 0.05, 0, 0.56, 2.09);
    for (const z of [2.12, -2.12]) K.box('#f7f7f2', 0.42, 0.17, 0.03, 0, 0.4, z); for (const x of [-0.66, 0.66]) { K.round('#fff7da', 0.38, 0.17, 0.08, 0.03, x, 0.68, 2.07); K.round('#c92a26', 0.36, 0.17, 0.08, 0.03, x, 0.7, -2.07); }
    for (const x of [-0.84, 0.84]) for (const z of [-1.3, 1.3]) { K.add(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 22), '#17181b', x, 0.35, z, 0, 0, Math.PI / 2); K.add(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12), '#b9bec4', x, 0.35, z, 0, 0, Math.PI / 2); K.add(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8), '#5b6067', x, 0.35, z, 0, 0, Math.PI / 2); }
    const g = new THREE.Group(); K.build(g, { rough: 0.28 }); scene.add(g); cars.push({ g, axis, dir, p: off, v: 7, lane: axis === 'x' ? dir * -3 : dir * 3 });
  };
  car('#e2492f', 'x', 1, -60);  car('#3d6ea8', 'x', -1, 50); car('#4f7f5a', 'z', 1, -45); car('#dfe3e8', 'z', 1, 30); car('#7a4c8c', 'z', -1, 55); car('#2f3a52', 'z', -1, -10);
  anim.push((dt, t, player) => {
    const c = t % 30, st = { x: c < 9 ? 'go' : c < 11 ? 'mid' : 'stop', z: c > 12 && c < 20 ? 'go' : c >= 20 && c < 22 ? 'mid' : 'stop' };
    signal.x = st.x; signal.z = st.z; lights.forEach((l) => l.m.color.copy(l.c).multiplyScalar(st[l.axis] === l.k ? 1.1 : 0.16));
    for (const k of cars) {
      const s = k.p * k.dir, stop = -13.5 - s; let gap = 99;
      if (st[k.axis] !== 'go' && stop > -0.5) gap = Math.max(0, stop);
      for (const o of cars) if (o !== k && o.axis === k.axis && o.dir === k.dir) { const d = o.p * o.dir - s; if (d > 0) gap = Math.min(gap, d - 6.5); }
      for (const o of taxis) { const a = (k.axis === 'x' ? o.x : o.z) * k.dir - s, b = Math.abs((k.axis === 'x' ? o.z : o.x) - k.lane); if (a > 0 && b < 2.4) gap = Math.min(gap, a - 6.5); }
      if (player) { const a = (k.axis === 'x' ? player.x : player.z) * k.dir - s, b = Math.abs((k.axis === 'x' ? player.z : player.x) - k.lane); if (a > 0 && b < 1.9) gap = Math.min(gap, a - 4); }
      const target = gap > 12 ? 8 : Math.max(0, gap * 0.7); k.v += (target - k.v) * Math.min(1, dt * 4); k.p += k.v * k.dir * dt; if (k.p * k.dir > 100) k.p = -100 * k.dir;
      k.g.position.set(k.axis === 'x' ? k.p : k.lane, 0.02, k.axis === 'x' ? k.lane : k.p); k.g.rotation.y = k.axis === 'x' ? (k.dir * Math.PI) / 2 : k.dir > 0 ? 0 : Math.PI;
    }
  });

  // Cổng sang khu lái xe
  B.at(PARK_GATE.x, PARK_GATE.z, 0, () => {
    for (const s of [-1, 1]) { B.box('#1f2a4d', 0.4, 3.3, 0.4, s * 1.75, 0, 0); B.box('#f0b63c', 0.46, 0.2, 0.46, s * 1.75, 0, 0); B.solid(0.5, 0.5, s * 1.75, 0, 4); for (let i = 0; i < 5; i++) B.box(i % 2 ? '#1c1f2a' : '#f7f5ee', 0.42, 0.22, 0.42, s * 1.75, 1.9 + i * 0.22, 0); }
    B.box('#1f2a4d', 4.3, 1.05, 0.34, 0, 3.2, 0); for (let i = 0; i < 18; i++) for (const r of [0, 1]) B.box((i + r) % 2 ? '#1c1f2a' : '#f7f5ee', 0.239, 0.16, 0.36, -2.03 + i * 0.239, 4.25 + r * 0.16, 0); for (const ry of [0, Math.PI]) sign('ドライブパーク', 4, 0.86, 0, 3.72, ry ? -0.18 : 0.18, ry, { bg: '#d13c23', fg: '#fff', sub: 'Khu lái xe' });
    B.add(new THREE.CylinderGeometry(1.3, 1.3, 0.03, 32), '#f0b63c', 0, 0.045, 0); B.add(new THREE.CylinderGeometry(1.1, 1.1, 0.04, 32), '#1f2a4d', 0, 0.045, 0);
  });

  buildCafes(B, scene, sign, glow, anim);
  B.build(scene, { ground: true });
  return {
    colliders: B.colliders, cars, taxis, signal, led, train, mount,
    update: (dt, t, p) => anim.forEach((f) => f(dt, t, p)),
    setNight(n) { F.forEach((m) => { m.emissiveIntensity = n * 0.95; }); glow.forEach((m) => { m.emissiveIntensity = 0.15 + n * 1.6; }); halo.material.opacity = n * 0.75; pool.material.opacity = n * 0.42; halo.visible = pool.visible = n > 0; mount.material.color.setScalar(1 - n * 0.78); },
  };
}
