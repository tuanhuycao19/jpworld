import * as THREE from 'three';
import { Batch } from './batch.js';
import { facade, signMaterial, canvasTexture, JP } from './textures.js';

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
  { id: 'kousaten', jp: 'こうさてん', k: '交差点', vi: 'Ngã tư lớn', x: 0, z: 0, r: 13, color: '#444a5e' },
];
export const SCHOOL_DOOR = new THREE.Vector3(-42, 0, -34.5);
export const LED_SPOT = new THREE.Vector3(18.5, 0, -10.6);
export const BOUND = 70;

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
    B.box('#a9abad', w * 0.3, 1.8, d * 0.3, x - w * 0.18, h + 0.5, z); if (R() < 0.5) B.cyl('#b0a28c', 1, 1, 1.8, x + w * 0.22, h + 0.5, z - d * 0.15);
    B.solid(w, d, x, z, h);
  };

  // --- Mặt đất ---
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ color: '#b9b4a8', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = canvasTexture(2048, 2048, (g, S) => {
    const u = S / 160, X = (v) => (v + 80) * u;
    g.fillStyle = '#c4beb1'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(80,70,60,.13)'; g.lineWidth = 1.5;
    for (let i = -80; i < 80; i += 2) { g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i), S); g.moveTo(0, X(i)); g.lineTo(S, X(i)); g.stroke(); }
    const area = (c, x, z, w, d) => { g.fillStyle = c; g.fillRect(X(x - w / 2), X(z - d / 2), w * u, d * u); };
    area('#d8c49c', -42, -25, 40, 23); area('#8fae62', -44, 50, 60, 44); area('#d9d2c2', -34, 50, 48, 5);
    area('#93b566', 23, 51, 25, 27); area('#dcc69a', 17, 47, 9, 9); area('#9dbb74', 48, -24, 34, 7);
    area('#4a4d55', 0, 0, 160, 12); area('#4a4d55', 0, 0, 12, 160);
    g.fillStyle = '#e9e7df';
    for (let i = -80; i < 80; i += 5) if (Math.abs(i + 1) > 14) { g.fillRect(X(i), X(-0.1), 2.6 * u, 0.2 * u); g.fillRect(X(-0.1), X(i), 0.2 * u, 2.6 * u); }
    for (let i = -5.4; i < 5.6; i += 1.2) for (const s of [-9.5, 6.5]) { g.fillRect(X(s), X(i), 3 * u, 0.62 * u); g.fillRect(X(i), X(s), 0.62 * u, 3 * u); }
    for (const a of [1, -1]) { g.save(); g.translate(X(0), X(0)); g.rotate((a * Math.PI) / 4); for (let i = -7; i < 7; i += 1.2) g.fillRect(i * u, -1.5 * u, 0.6 * u, 3 * u); g.restore(); }
    g.strokeStyle = '#e8c23a'; g.lineWidth = 0.35 * u;
    for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(X(s * 80), X(t * 7)); g.lineTo(X(s * 11), X(t * 7)); g.moveTo(X(t * 7), X(s * 80)); g.lineTo(X(t * 7), X(s * 11)); g.stroke(); }
  });
  road.anisotropy = 8;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: road, roughness: 0.95 }));
  plane.rotation.x = -Math.PI / 2; plane.position.y = 0.02; plane.receiveShadow = true; scene.add(plane);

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
  // Đường tàu trên cao
  B.box('#a9a69d', 230, 1, 7, 0, 6.6, -73); B.box('#8f8c84', 230, 1.1, 0.25, 0, 7.6, -69.6);
  for (let x = -110; x <= 110; x += 14) B.box('#9b978d', 1.6, 6.6, 4, x, 0, -73);
  const train = new THREE.Group();
  const T = new Batch();
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 13; T.box('#e9ecef', 12.4, 3.1, 3, x, 0.5, 0); T.box('#3aa66a', 12.45, 0.5, 3.05, x, 0.9, 0); T.box('#2b3547', 11, 1, 3.06, x, 2, 0); T.box('#7e858d', 11.5, 0.5, 2.4, x, 0, 0); T.box('#c5cad0', 6, 0.35, 1.6, x, 3.6, 0);
  }
  T.build(train); train.position.set(-170, 7.7, -73); scene.add(train);
  anim.push((dt, t) => { const c = t % 26; train.position.x = c < 8 ? -190 + 220 * (1 - (1 - c / 8) ** 2.2) : c < 13 ? 30 : 30 + 170 * ((c - 13) / 13) ** 2; });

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
  const water = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshStandardMaterial({ color: '#4d93a6', roughness: 0.12, metalness: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.set(-34, 0.06, 63); scene.add(water); B.solid(9.4, 9.4, -34, 63, 0.6);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; B.ball(i % 2 ? '#8e8a80' : '#a39f94', 0.5 + R() * 0.3, -34 + Math.cos(a) * 5.7, 0.1, 63 + Math.sin(a) * 5.7, 0.7, 0); }
  // cầu trượt, xích đu, ghế
  B.box('#3f86c9', 1.1, 0.12, 4.4, 27, 1.1, 44, 0); B.flat.pop(); B.add(new THREE.BoxGeometry(1.1, 0.12, 4.4), '#f0b63c', 27, 1.15, 45, 0.5);
  for (const k of [-0.5, 0.5]) for (const z of [42, 43]) B.cyl('#d23b32', 0.07, 0.07, 2.6, 27 + k, 0, z, 8); B.box('#d23b32', 1.2, 0.12, 1.2, 27, 2.2, 42.5); B.solid(1.4, 5.4, 27, 44.6, 2.6);
  for (const x of [20, 25]) for (const z of [57, 59]) B.add(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), '#3f86c9', x, 1.55, z, z === 57 ? 0.3 : -0.3); B.box('#3f86c9', 5.2, 0.12, 0.12, 22.5, 3, 58);
  for (const x of [21.6, 23.4]) { B.box('#5b4030', 0.7, 0.08, 0.35, x, 0.7, 58); for (const k of [-0.3, 0.3]) B.box('#777', 0.03, 2.3, 0.03, x + k, 0.75, 58); } B.solid(5, 1, 22.5, 58, 3);

  // --- Nhà ở và vòng nhà bao quanh ---
  for (const [x, z] of [[42, 50], [54, 50], [65, 50], [42, 64], [54, 64], [65, 64]]) B.at(x, z, z < 55 ? Math.PI : 0, () => {
    const c = ['#efe6d2', '#d9c9b0', '#e7ddd0', '#cdd3cf'][Math.floor(R() * 4)], r = ['#46505e', '#6b4438', '#3f5a56'][Math.floor(R() * 3)];
    B.box(c, 8, 3.2, 7, 0, 0, 0); B.box(c, 6.4, 2.6, 5.6, 0, 3.2, 0); B.roof(r, 9.6, 1, 8.6, 0, 3.1, 0, 0.7); B.roof(r, 8, 2, 7.2, 0, 5.8, 0, 0.25); B.box('#6a4632', 1.3, 2.3, 0.12, -1.6, 0, 3.52); B.box('#a7cbd8', 2.4, 1.4, 0.1, 1.4, 1, 3.52); B.box('#a7cbd8', 3.4, 1.1, 0.1, 0, 4.1, 2.82); B.solid(8, 7, 0, 0, 7);
  });
  tower(2, 9, 20, 12, 66, -18); tower(1, 9, 16, 9, 63, -55); tower(5, 11, 14, 8, -63, -59); tower(0, 12, 19, 8, -30, -61); tower(3, 10, 12, 8, -47, -61);
  const ring = lite ? 11 : 9.5;
  for (let side = 0; side < 4; side++) for (let row = 0; row < 2; row++) for (let p = -96; p <= 96; p += ring + R() * 3) {
    if (side !== 0 && Math.abs(p) < 13 && row === 0) continue;
    const off = (side === 0 ? 88 : 80) + row * 16, w = 8 + R() * 4, h = (row ? 20 : 9) + R() * (row ? 26 : 13), mi = Math.floor(R() * 6);
    B.at(0, 0, [Math.PI, 0, Math.PI / 2, -Math.PI / 2][side], () => { B.walls(F[mi], w, h, 10, p, off); B.box('#8d8f92', w + 0.2, 0.4, 10.2, p, h, off); });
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
  const trees = [[-60, -17], [-52, -17], [-32, -17], [-25, -17], [-60, -33], [-24, -33], [-12.5, 34], [-12.5, 42], [-12.5, 58], [-12.5, 66], [-26, 40], [-38, 40], [-48, 38], [-26, 58], [-46, 62], [-54, 66], [-20, 64], [-44, 30], [34, 40], [34, 50], [34, 62], [13, 38], [13, 60], [33, -24], [40, -20], [55, -20], [62, -26], [13, -40], [13, -50], [-13, -40], [-13, -52], [-13, -64]];
  const blossoms = [], q = new THREE.Quaternion();
  for (const [x, z] of trees) {
    const s = 0.85 + R() * 0.45; B.cyl('#5d4038', 0.14 * s, 0.28 * s, 2.8 * s, x, 0, z, 7); B.add(new THREE.CylinderGeometry(0.07, 0.13, 1.8 * s, 5), '#5d4038', x + 0.5 * s, 2.8 * s, z, 0, 0, -0.7); B.add(new THREE.CylinderGeometry(0.07, 0.13, 1.8 * s, 5), '#5d4038', x - 0.5 * s, 2.7 * s, z, 0, 0, 0.7); B.solid(0.7, 0.7, x, z, 3);
    for (let i = 0; i < (lite ? 9 : 15); i++) { const a = R() * 6.28, r = R() * 1.9 * s; blossoms.push(new THREE.Matrix4().compose(new THREE.Vector3(x + Math.cos(a) * r, (3.4 + R() * 1.7 - r * 0.25) * s, z + Math.sin(a) * r), q.clone().setFromEuler(new THREE.Euler(R() * 3, R() * 3, 0)), new THREE.Vector3().setScalar((0.65 + R() * 0.55) * s))); }
  }
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }), blossoms.length);
  blossoms.forEach((m, i) => { leaf.setMatrixAt(i, m); leaf.setColorAt(i, col.set(['#f8c1d0', '#f4a9c0', '#fbd9e2', '#f7b7c9'][i % 4])); }); leaf.castShadow = true; leaf.receiveShadow = true; scene.add(leaf);

  // --- Đồ đạc đường phố ---
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd58a', emissiveIntensity: 0 }); glow.push(bulb);
  const lamps = []; for (let i = -66; i <= 66; i += 22) if (Math.abs(i) > 11) for (const s of [-8.2, 8.2]) { lamps.push([i, s]); lamps.push([s, i]); }
  const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 10, 8), bulb, lamps.length);
  lamps.forEach(([x, z], i) => { B.cyl('#3c4350', 0.07, 0.11, 4.4, x, 0, z, 8); B.box('#3c4350', 0.7, 0.1, 0.7, x, 4.8, z); B.solid(0.3, 0.3, x, z, 4); bi.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 4.62, z)); }); scene.add(bi);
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
  const car = (c, axis, dir, off, taxi) => {
    const K = new Batch(); K.box(c, 1.9, 0.75, 4.2, 0, 0.35, 0); K.box('#2c3a48', 1.65, 0.65, 2.3, 0, 1.1, -0.2); K.box(c, 1.7, 0.1, 2.2, 0, 1.75, -0.2); if (taxi) K.box('#ffd35c', 0.7, 0.25, 0.3, 0, 1.85, -0.2);
    for (const x of [-0.85, 0.85]) for (const z of [-1.3, 1.3]) K.add(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 12), '#1c1d21', x, 0.36, z, 0, 0, Math.PI / 2); K.box('#fff4cf', 1.6, 0.18, 0.05, 0, 0.7, 2.11); K.box('#d0312d', 1.6, 0.16, 0.05, 0, 0.7, -2.11);
    const g = new THREE.Group(); K.build(g); scene.add(g); cars.push({ g, axis, dir, p: off, v: 7, lane: axis === 'x' ? dir * -3 : dir * 3 });
  };
  car('#e2492f', 'x', 1, -60); car('#f4f1ea', 'x', 1, -20, true); car('#3d6ea8', 'x', -1, 50); car('#f0b63c', 'x', -1, 15, true); car('#4f7f5a', 'z', 1, -45); car('#dfe3e8', 'z', 1, 30); car('#7a4c8c', 'z', -1, 55); car('#2f3a52', 'z', -1, -10);
  anim.push((dt, t, player) => {
    const c = t % 30, st = { x: c < 9 ? 'go' : c < 11 ? 'mid' : 'stop', z: c > 12 && c < 20 ? 'go' : c >= 20 && c < 22 ? 'mid' : 'stop' };
    lights.forEach((l) => l.m.color.copy(l.c).multiplyScalar(st[l.axis] === l.k ? 1.1 : 0.16));
    for (const k of cars) {
      const s = k.p * k.dir, stop = -13.5 - s; let gap = 99;
      if (st[k.axis] !== 'go' && stop > -0.5) gap = Math.max(0, stop);
      for (const o of cars) if (o !== k && o.axis === k.axis && o.dir === k.dir) { const d = o.p * o.dir - s; if (d > 0) gap = Math.min(gap, d - 6.5); }
      if (player) { const a = (k.axis === 'x' ? player.x : player.z) * k.dir - s, b = Math.abs((k.axis === 'x' ? player.z : player.x) - k.lane); if (a > 0 && b < 1.9) gap = Math.min(gap, a - 4); }
      const target = gap > 12 ? 8 : Math.max(0, gap * 0.7); k.v += (target - k.v) * Math.min(1, dt * 4); k.p += k.v * k.dir * dt; if (k.p * k.dir > 100) k.p = -100 * k.dir;
      k.g.position.set(k.axis === 'x' ? k.p : k.lane, 0.02, k.axis === 'x' ? k.lane : k.p); k.g.rotation.y = k.axis === 'x' ? (k.dir * Math.PI) / 2 : k.dir > 0 ? 0 : Math.PI;
    }
  });

  B.build(scene);
  return {
    colliders: B.colliders, cars, led,
    update: (dt, t, p) => anim.forEach((f) => f(dt, t, p)),
    setNight(n) { F.forEach((m) => { m.emissiveIntensity = n * 0.95; }); glow.forEach((m) => { m.emissiveIntensity = 0.15 + n * 1.6; }); mount.material.color.setScalar(1 - n * 0.78); },
  };
}
