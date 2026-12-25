import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI = Math.PI, HALF = PI / 2;
let shared, low = false; // low: máy yếu, giảm số cạnh của chi tiết tròn
const few = (n, min = 6) => (low ? Math.max(Math.min(n, min), Math.round(n * 0.55)) : n);
// Vật liệu dùng chung cho mọi xe, màu lấy theo đỉnh
export function carMaterials(lite) {
  const o = { vertexColors: true }; low = lite;
  return (shared ??= {
    paint: lite ? new THREE.MeshStandardMaterial({ ...o, roughness: 0.3, metalness: 0.15, side: THREE.DoubleSide }) : new THREE.MeshPhysicalMaterial({ ...o, roughness: 0.42, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide }),
    trim: new THREE.MeshStandardMaterial({ ...o, roughness: 0.72, side: THREE.DoubleSide }),
    metal: new THREE.MeshStandardMaterial({ ...o, roughness: 0.24, metalness: 0.92 }),
    glass: new THREE.MeshStandardMaterial({ color: '#1b2a35', roughness: 0.04, metalness: 0.5, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
    lens: new THREE.MeshStandardMaterial({ color: '#dfeaf2', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.35, depthWrite: false }),
  });
}

// Nội suy bậc ba không vọt lố, dùng cho đường viền thân xe
export function curve(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * pts[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * pts[i + 1][1] + (b - a) * h * m[i + 1];
  };
}

export class Kit {
  constructor(mats) { this.mats = mats; this.parts = new Map(); }
  put(mat, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    const n = g.attributes.position.count, k = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i++) q.toArray(k, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(k, 3)); const m = typeof mat === 'string' ? this.mats[mat] : mat; if (!this.parts.has(m)) this.parts.set(m, []); this.parts.get(m).push(g); return this;
  }
  box(m, c, w, h, d, x, y, z, rx, ry, rz) { return this.put(m, new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
  round(m, c, w, h, d, r, x, y, z, rx, ry, rz) { return this.put(m, new RoundedBoxGeometry(w, h, d, low || Math.max(w, h, d) < 0.3 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z, rx, ry, rz); }
  cyl(m, c, r1, r2, len, axis, x, y, z, seg = 20) { return this.put(m, new THREE.CylinderGeometry(r1, r2, len, few(seg)), c, x, y, z, axis === 'z' ? HALF : 0, 0, axis === 'x' ? -HALF : 0); }
  ball(m, c, r, x, y, z, sx = 1, sy = 1, sz = 1) { const g = new THREE.SphereGeometry(r, few(r < 0.12 ? 14 : 24), few(r < 0.12 ? 10 : 16)); g.scale(sx, sy, sz); return this.put(m, g, c, x, y, z); }
  torus(m, c, R, r, x, y, z, rx = 0, ry = 0, arc = PI * 2, seg = 32) { return this.put(m, new THREE.TorusGeometry(R, r, few(8, 5), few(seg, 10), arc), c, x, y, z, rx, ry); }
  // Ống cong đi qua các điểm
  tube(m, c, pts, r, { closed = false, seg = pts.length * 6, sides = 8, sharp = false } = {}) {
    const v = pts.map((p) => new THREE.Vector3(...p)); let path;
    if (sharp || v.length === 2) { path = new THREE.CurvePath(); for (let i = 1; i < v.length; i++) path.add(new THREE.LineCurve3(v[i - 1], v[i])); } else path = new THREE.CatmullRomCurve3(v, closed, 'centripetal');
    return this.put(m, new THREE.TubeGeometry(path, few(seg, 2), r, few(sides, 5), closed), c);
  }
  pair(fn) { fn(1); fn(-1); return this; }
  build(parent) {
    this.parts.forEach((gs, m) => { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.castShadow = !m.transparent && !(low && m === this.mats.metal); mesh.receiveShadow = true; if (m.transparent) mesh.renderOrder = 2; parent.add(mesh); gs.forEach((g) => g.dispose()); }); return parent;
  }
}

// Vỏ xe: nối các mặt cắt dọc theo z. Mỗi mặt cắt có phần hông (levels mức cao) và phần nóc bo tròn (bậc n).
// pick(vùng, chỉ số, z) trả về [vật liệu, màu] hoặc null để khoét lỗ. vùng: 'side' | 'top' | 'front' | 'rear'
export function shell(K, o) {
  const { z0, z1, W, top, mid, sill, n = 4, levels = [0, 0.2, 0.4, 0.6, 0.8, 1], arcs = 12, wheels = [], arch = 0, tuck = 0.08, flare = 0, tumble = 0, pick, cuts = [], count: detail = 46 } = o, count = few(detail);
  const low = (z) => { let y = sill; for (const [wz, wy] of wheels) { const d = Math.abs(z - wz); if (d < arch) y = Math.max(y, wy + Math.sqrt(arch * arch - d * d)); } return y; };
  const zs = new Set([z0, z1, ...cuts]); for (let i = 1; i < count; i++) { const t = i / count, e = t - (Math.sin(t * PI * 2) / (PI * 2)) * 0.75; zs.add(z0 + (z1 - z0) * e); }
  for (const [wz] of wheels) for (let i = 0; i <= 14; i++) { const a = Math.cos((i / 14) * PI) * arch; zs.add(wz + a * 0.9999); if (i % 14 === 0) zs.add(wz + a * 1.0005); }
  const Z = [...zs].filter((z) => z >= z0 && z <= z1).sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 1e-5), L = levels.length, R = L + arcs;
  const wide = (z, y) => { let w = W(z); for (const [wz, wy] of wheels) w += flare * Math.exp(-(((z - wz) / (arch * 1.25)) ** 2) - ((Math.max(0, y - wy - arch * 0.6)) / 0.3) ** 2); const m = mid(z), t = Math.min(1, Math.max(0, (m - y) / (m - sill))); return w * (1 - tuck * t * t) * (1 - tumble * Math.max(0, y - sill)); };
  const ring = Z.map((z) => { const m = Math.max(mid(z), low(z) + 0.02), h = Math.max(0.001, top(z) - m), p = []; for (const f of levels) { const y = Math.max(low(z), sill + (mid(z) - sill) * f); p.push([wide(z, y), y]); } for (let i = 1; i <= arcs; i++) { const a = (i / arcs) * HALF, y = m + h * Math.sin(a) ** (2 / n); p.push([i === arcs ? 0 : wide(z, y) * Math.cos(a) ** (2 / n), y]); } return p; });
  const pos = [], M = R * 2; Z.forEach((z, i) => { for (let j = 0; j < R; j++) pos.push(ring[i][j][0], ring[i][j][1], z); for (let j = 0; j < R; j++) pos.push(-ring[i][j][0], ring[i][j][1], z); });
  const faces = [], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < R - 1; j++) { const a = i * M + j, b = a + 1, c = a + M, d = c + 1, e = a + R, f = b + R, p = c + R, q = d + R; faces.push([[a, b, d, a, d, c], j < L - 1 ? 'side' : 'top', j < L - 1 ? j : j - L + 1, (Z[i] + Z[i + 1]) / 2], [[e, q, f, e, p, q], j < L - 1 ? 'side' : 'top', j < L - 1 ? j : j - L + 1, (Z[i] + Z[i + 1]) / 2]); }
  g.setIndex(faces.flatMap((f) => f[0])); g.computeVertexNormals(); const nor = g.attributes.normal; const out = new Map();
  const emit = (idx, zone, k, z, flat) => { const r = pick(zone, k, z); if (!r) return; const key = r.join(); if (!out.has(key)) out.set(key, { r, p: [], n: [] }); const o = out.get(key); for (const v of idx) { o.p.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); if (flat) o.n.push(0, 0, flat); else o.n.push(nor.getX(v), nor.getY(v), nor.getZ(v)); } };
  faces.forEach((f) => emit(...f));
  for (const [i, s, zone] of [[Z.length - 1, 1, 'front'], [0, -1, 'rear']]) for (let j = 0; j < R - 1; j++) { const a = i * M + j, b = a + 1, c = a + R, d = b + R; emit(s > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d], zone, j, Z[i], s); }
  out.forEach(({ r, p, n: q }) => { const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); K.put(r[0], m, r[1]); });
  return { x: wide, low, mid, top };
}

// Bánh xe đặt tâm ở gốc, trục quay x, mặt ngoài quay về +x
export function wheel(mats, { r, w, rim = 0.68, spokes = 5, color = '#c9ced4', tread = 'road', disc = true, white = false }) {
  const K = new Kit(mats), g = new THREE.Group(), R = r * rim, prof = [], h = w / 2, lathe = (p) => { const q = new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), few(40)); return q; };
  prof.push([R, -h * 0.82], [R + (r - R) * 0.35, -h], [r * 0.955, -h * 0.94], [r * 0.99, -h * 0.78]); for (const a of [-0.45, 0, 0.45]) prof.push([r, (a - 0.12) * h], [r * 0.972, (a - 0.09) * h], [r * 0.972, (a + 0.09) * h], [r, (a + 0.12) * h]); prof.push([r * 0.99, h * 0.78], [r * 0.955, h * 0.94], [R + (r - R) * 0.35, h], [R, h * 0.82]);
  K.put('trim', lathe(prof), '#1a1b1e', 0, 0, 0, 0, 0, -HALF);
  if (tread === 'mud') for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; for (const s of [-1, 1]) K.box('trim', '#17181b', w * 0.44, 0.04, r * 0.13, s * w * 0.27, Math.sin(a + s * 0.06) * r, Math.cos(a + s * 0.06) * r, -a - s * 0.06 + HALF, 0, 0); }
  else if (!low) for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; for (const s of [-1, 1]) K.box('trim', '#111214', w * 0.13, 0.006, 0.012, s * w * 0.41, Math.sin(a) * r * 0.968, Math.cos(a) * r * 0.968, -a + HALF, 0, 0); }
  K.torus('trim', white ? '#e9e9e4' : '#2b2d31', r * 0.86, 0.006, h * 0.985, 0, 0, 0, HALF, PI * 2, 48);
  K.put('metal', lathe([[R * 1.0, h * 0.9], [R * 0.94, h * 0.84], [R * 0.9, h * 0.35], [R * 0.86, -h * 0.8], [R * 0.98, -h * 0.86]]), color, 0, 0, 0, 0, 0, -HALF);
  K.cyl('metal', color, R * 0.22, R * 0.26, w * 0.22, 'x', h * 0.62, 0, 0, 24); K.cyl('metal', '#8d949c', R * 0.12, R * 0.13, 0.02, 'x', h * 0.62 + w * 0.12, 0, 0, 16);
  if (spokes === 'steel') { K.cyl('metal', color, R * 0.92, R * 0.92, w * 0.08, 'x', h * 0.45, 0, 0, 32); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; K.cyl('trim', '#17181b', R * 0.12, R * 0.12, w * 0.1, 'x', h * 0.46, Math.sin(a) * R * 0.66, Math.cos(a) * R * 0.66, 12); } }
  else if (spokes === 'wire') for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; K.tube('metal', '#d5dade', [[(i % 2 ? 0.6 : -0.6) * h, Math.sin(a) * R * 0.2, Math.cos(a) * R * 0.2], [0, Math.sin(a + 0.5) * R * 0.93, Math.cos(a + 0.5) * R * 0.93]], 0.005, { seg: 1, sides: 5 }); }
  else for (let i = 0; i < spokes; i++) { const a = (i / spokes) * PI * 2; for (const s of [-1, 1]) { const b = a + (s * PI) / spokes / 3.1, q = new THREE.BoxGeometry(w * 0.13, R * 0.8, R * (spokes > 7 ? 0.1 : 0.15)); q.translate(0, R * 0.54, 0); q.rotateZ(-0.12); q.rotateX(b); K.put('metal', q, color, h * 0.6, 0, 0); } }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; K.cyl('metal', '#6d747c', 0.012, 0.012, 0.03, 'x', h * 0.62 + w * 0.11, Math.sin(a) * R * 0.17, Math.cos(a) * R * 0.17, 6); }
  if (disc) { K.cyl('metal', '#9aa0a6', R * 0.74, R * 0.74, 0.02, 'x', -h * 0.05, 0, 0, 32); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; K.cyl('trim', '#2a2c30', 0.012, 0.012, 0.024, 'x', -h * 0.05, Math.sin(a) * R * 0.58, Math.cos(a) * R * 0.58, 6); } }
  return K.build(g);
}
export const steeringWheel = (mats, r = 0.18, flat = false) => { const K = new Kit(mats), g = new THREE.Group(); K.torus('trim', '#1b1c20', r, r * 0.095, 0, 0, 0, 0, 0, PI * 2, 36); K.cyl('trim', '#26282d', r * 0.32, r * 0.36, 0.045, 'z', 0, 0, 0.005, 24); for (const a of flat ? [0, PI] : [0.12, PI - 0.12, -HALF]) K.box('metal', '#6d747c', r * 0.72, r * 0.17, 0.014, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0, 0, 0, a); K.cyl('metal', '#c9ced4', r * 0.1, r * 0.1, 0.052, 'z', 0, 0, 0.004, 16); return K.build(g); };
