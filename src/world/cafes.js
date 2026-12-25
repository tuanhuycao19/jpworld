import * as THREE from 'three';
import { canvasTexture, JP } from './textures.js';
import { makeCharacter } from './characters.js';

// Hai quán cà phê hư cấu, tên, biểu tượng và màu sắc tự thiết kế.
export const CAFES = [
  { name: 'やまかぜコーヒー', x: 25, z: -40, wall: '#e9dcc0', main: '#2f4a7a', wood: '#a87845', cloth: '#e6b84a', icon: 'mountain', menu: ['フィン コーヒー', 'ミルク コーヒー', 'おちゃ'], staff: { hair: '#241a18', style: 'bun', top: '#f4ead6', bottom: '#2f4a7a', skin: '#e9bf96', skirt: true } },
  { name: 'ほしねこカフェ', x: 24, z: 32, wall: '#efe3e4', main: '#6b3558', wood: '#6a4a3c', cloth: '#f0a35e', icon: 'cat', menu: ['エスプレッソ', 'カフェラテ', 'ケーキ'], staff: { hair: '#8a5a34', style: 'short', top: '#3a2a35', bottom: '#4a4038', skin: '#f3cfae', glasses: true } },
];
const logo = (c) => canvasTexture(256, 256, (g) => {
  g.fillStyle = c.main; g.fillRect(0, 0, 256, 256); g.strokeStyle = c.cloth; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#fffaf0'; g.strokeStyle = '#fffaf0'; g.lineCap = g.lineJoin = 'round';
  if (c.icon === 'mountain') { g.beginPath(); g.moveTo(44, 160); g.lineTo(100, 76); g.lineTo(132, 122); g.lineTo(156, 94); g.lineTo(212, 160); g.fill(); g.lineWidth = 9; for (const y of [182, 204]) { g.beginPath(); g.moveTo(70, y); g.bezierCurveTo(100, y - 14, 140, y + 14, 186, y); g.stroke(); } } else { g.beginPath(); g.moveTo(66, 106); g.lineTo(76, 58); g.lineTo(112, 88); g.lineTo(144, 88); g.lineTo(180, 58); g.lineTo(190, 106); g.arc(128, 128, 66, -0.35, Math.PI + 0.35); g.fill(); g.fillStyle = c.main; for (const x of [102, 154]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 6 : 14; g.lineTo(x + Math.cos(a) * r, 126 + Math.sin(a) * r); } g.fill(); } g.beginPath(); g.arc(128, 150, 6, 0, 7); g.fill(); }
});
const menu = (c) => canvasTexture(512, 256, (g) => { g.fillStyle = '#2a2522'; g.fillRect(0, 0, 512, 256); g.fillStyle = c.cloth; g.font = `700 40px ${JP}`; g.fillText('メニュー', 28, 54); g.fillStyle = '#fffaf0'; g.font = `500 36px ${JP}`; c.menu.forEach((t, i) => { g.fillText(t, 28, 116 + i * 52); g.fillText(['450', '500', '380'][i] + 'えん', 372, 116 + i * 52); }); });

export function buildCafes(B, scene, sign, glow, anim) {
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe4ea', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffc878', emissiveIntensity: 0.4 }); glow.push(bulb);
  for (const c of CAFES) B.at(c.x, c.z, -Math.PI / 2, () => {
    const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z).applyMatrix4(B.m); m.rotation.y = -Math.PI / 2; scene.add(m); return m; };
    // Khung nhà: tường ba mặt, mặt trước kính, cửa để trống ở giữa
    B.box(c.wood, 10, 0.06, 8, 0, 0, 0); for (let i = 0; i < 20; i++) B.box(i % 2 ? c.wood : '#8d6644', 0.48, 0.02, 7.8, -4.8 + i * 0.5, 0.06, 0);
    B.box(c.wall, 10, 4, 0.3, 0, 0, -3.95); B.solid(10, 0.3, 0, -3.95, 4.4); for (const s of [-1, 1]) { B.box(c.wall, 0.3, 4, 8, s * 4.95, 0, 0); B.solid(0.3, 8, s * 4.95, 0, 4.4); B.box(c.wood, 0.25, 4, 0.3, s * 1.4, 0, 3.9); B.box(c.main, 3.4, 0.7, 0.24, s * 3.15, 0, 3.9); B.solid(3.5, 0.3, s * 3.15, 3.9, 4); put(new THREE.PlaneGeometry(3.4, 2.4), glass, s * 3.15, 1.9, 3.9); B.box(c.wood, 0.08, 2.4, 0.1, s * 3.15, 0.7, 3.9); B.box(c.wood, 3.4, 0.08, 0.1, s * 3.15, 2.4, 3.9); }
    B.box(c.wall, 10.2, 0.9, 0.3, 0, 3.1, 3.95); B.box('#efe6d6', 9.8, 0.08, 7.8, 0, 3.95, 0); B.box(c.main, 10.8, 0.4, 8.8, 0, 4.05, 0.1); B.box('#8d8f92', 10.4, 0.1, 8.4, 0, 4.45, 0.1); B.box('#d3d6d3', 1.3, 0.9, 0.9, 3, 4.5, -2);
    sign(c.name, 6.2, 0.78, 0.6, 3.55, 4.14, 0, { bg: c.main, fg: '#fffaf0' });
    const badge = new THREE.MeshBasicMaterial({ map: logo(c) }); put(new THREE.CircleGeometry(0.62, 36), badge, -3.5, 3.55, 4.15);
    // Mái hiên sọc và sân ngoài trời
    for (let i = 0; i < 20; i++) B.add(new THREE.BoxGeometry(0.5, 0.05, 1.5), i % 2 ? '#fffaf0' : c.cloth, -4.75 + i * 0.5, 2.85, 4.7, 0.3);
    B.box(c.wood, 10, 0.1, 3.2, 0, 0, 5.7);
    for (const x of [-3.5, 3.5]) {
      B.cyl('#d9dcdd', 0.04, 0.04, 2.6, x, 0.1, 6, 8); B.add(new THREE.ConeGeometry(1.5, 0.5, 8), c.cloth, x, 2.75, 6); B.cyl('#f2ece0', 0.55, 0.55, 0.05, x, 0.8, 6, 24); B.cyl('#55595f', 0.3, 0.3, 0.05, x, 0.1, 6, 18); B.solid(1, 1, x, 6, 1);
      for (const s of [-1, 1]) { B.cyl(c.wood, 0.24, 0.24, 0.06, x + s * 0.95, 0.52, 6, 16); B.cyl('#55595f', 0.03, 0.18, 0.44, x + s * 0.95, 0.1, 6, 10); B.box(c.wood, 0.05, 0.42, 0.42, x + s * 1.17, 0.58, 6); B.cyl('#ffffff', 0.07, 0.05, 0.1, x + s * 0.25, 0.85, 6, 12); B.cyl('#4a2c1c', 0.06, 0.06, 0.01, x + s * 0.25, 0.945, 6, 12); }
    }
    // Bên trong: quầy, máy pha, tủ bánh, kệ ly, bàn, đèn treo
    B.round(c.main, 5.4, 1.02, 0.8, 0.05, -1.6, 0.06, -1.7); B.round(c.wood, 5.6, 0.08, 0.95, 0.03, -1.6, 1.08, -1.7); B.solid(5.6, 0.95, -1.6, -1.7, 1.3);
    B.round('#c9ced2', 1.1, 0.55, 0.55, 0.06, -3.3, 1.16, -1.75); B.box('#2b2e33', 0.9, 0.16, 0.06, -3.3, 1.3, -1.45); for (const x of [-3.55, -3.05]) B.cyl('#2b2e33', 0.05, 0.05, 0.12, x, 1.26, -1.42); B.box('#e8ecee', 1.2, 0.5, 0.5, -0.1, 1.16, -1.75); for (let i = 0; i < 4; i++) B.ball(['#e6b07a', '#c97f4a', '#f4d6c6'][i % 3], 0.1, -0.5 + i * 0.27, 1.72, -1.75, 0.7);
    for (const y of [1.5, 2.1]) { B.box(c.wood, 3, 0.06, 0.35, 3, y, -3.6); for (let i = 0; i < 9; i++) B.cyl(['#ffffff', c.cloth, c.main][i % 3], 0.09, 0.07, 0.17, 1.75 + i * 0.31, y + 0.06, -3.6, 12); }
    put(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: menu(c) }), -1.8, 2.75, -3.78);
    for (const z of [-0.9, 1.9]) { B.cyl(c.wood, 0.5, 0.5, 0.06, 3.2, 0.74, z, 24); B.cyl('#55595f', 0.05, 0.25, 0.7, 3.2, 0.06, z, 12); B.solid(0.9, 0.9, 3.2, z, 1); for (const s of [-1, 1]) { B.cyl(c.cloth, 0.23, 0.23, 0.09, 3.2 + s * 0.88, 0.5, z, 18); B.cyl('#55595f', 0.03, 0.17, 0.44, 3.2 + s * 0.88, 0.06, z, 10); } }
    for (const [x, z] of [[-3.4, -0.6], [-1.4, -0.6], [3.2, -0.9], [3.2, 1.9]]) { B.cyl('#33363d', 0.012, 0.012, 1.1, x, 2.85, z, 5); B.add(new THREE.ConeGeometry(0.26, 0.24, 18, 1, true), c.main, x, 2.78, z); put(new THREE.SphereGeometry(0.1, 12, 10), bulb, x, 2.66, z); }
    for (const x of [-4.4, 4.4]) { B.cyl('#b9794f', 0.24, 0.18, 0.4, x, 0.1, 4.5, 14); for (let i = 0; i < 7; i++) B.add(new THREE.ConeGeometry(0.07, 0.9, 5), i % 2 ? '#5c8d4c' : '#456f3d', x + Math.cos(i) * 0.12, 0.85, 4.5 + Math.sin(i) * 0.12, Math.sin(i) * 0.4, 0, -Math.cos(i) * 0.4); }
    const warm = new THREE.PointLight('#ffc482', 0, 11, 1.3); warm.position.set(0.5, 2.7, 0).applyMatrix4(B.m); scene.add(warm); glow.push({ set emissiveIntensity(v) { warm.intensity = 3 + v * 9; } });
    const barista = makeCharacter(c.staff), p = new THREE.Vector3(-1.7, 0.06, -2.75).applyMatrix4(B.m); barista.root.position.copy(p); barista.root.rotation.y = -Math.PI / 2; scene.add(barista.root); anim.push((dt, t) => barista.animate(dt, 0, t));
  });
}
