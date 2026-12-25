// Khu lái xe: đường đua khép kín, địa hình, dốc nhảy và cách tính vòng. Tọa độ tính từ tâm khu.
export const BOX = { x0: -196, x1: 196, z0: -142, z1: 142 };
export const ROAD = 6.5; // nửa bề rộng mặt đường
const CTRL = [[0, 104], [45, 104], [90, 104], [136, 97], [165, 68], [152, 34], [116, 20], [100, -8], [120, -34], [160, -50], [168, -88], [136, -112], [88, -104], [52, -80], [12, -76], [-26, -100], [-70, -116], [-122, -110], [-166, -84], [-172, -40], [-146, -8], [-150, 28], [-174, 58], [-162, 94], [-118, 106], [-60, 104]];
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
export const N = 560;
// Chia đều đường tâm theo chiều dài; mỗi mẫu có hướng (tx, tz) và độ cong k (dương: rẽ trái)
export const track = (() => {
  const raw = [], n = CTRL.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < 80; j++) { const p = [-1, 0, 1, 2].map((o) => CTRL[(i + o + n) % n]); raw.push([cat(p[0][0], p[1][0], p[2][0], p[3][0], j / 80), cat(p[0][1], p[1][1], p[2][1], p[3][1], j / 80)]); }
  const cum = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const length = cum.at(-1), pts = []; let j = 0;
  for (let i = 0; i < N; i++) { const s = (i / N) * length; while (cum[j + 1] < s) j++; const t = (s - cum[j]) / (cum[j + 1] - cum[j]), a = raw[j], b = raw[(j + 1) % raw.length]; pts.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t }); }
  const at = (i) => pts[(i + N) % N];
  pts.forEach((p, i) => { const a = at(i - 1), b = at(i + 1), d = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / d; p.tz = (b.z - a.z) / d; });
  pts.forEach((p, i) => { const a = at(i - 3), b = at(i + 3); p.k = (a.tz * b.tx - a.tx * b.tz) / ((6 * length) / N); });
  return { pts, length, step: length / N };
})();
export function nearest(x, z) { let b = 1e9, i = 0; for (let j = 0; j < N; j++) { const p = track.pts[j], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; i = j; } } return { i, d: Math.sqrt(b) }; }

// Các mảng nền phẳng
export const PADDOCK = { x: 0, z: 66, w: 130, d: 36 };
export const DRIFT = { x: 44, z: -10, w: 76, d: 72 };
export const DIRT = { x: -86, z: -12, w: 74, d: 88 };
export const inside = (r, x, z, m = 0) => Math.abs(x - r.x) < r.w / 2 + m && Math.abs(z - r.z) < r.d / 2 + m;
export const LINKS = [{ x: -52, z: 91, w: 11, d: 16 }, { x: 52, z: 91, w: 11, d: 16 }];

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (x, z, cx, cz, r, h) => { const d = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r); return d >= 1 ? 0 : h * (1 - d) ** 2; };
const HILLS = [[-168, -72, 74, 8], [156, -84, 66, 6.5], [168, 60, 52, 3.5]];
const MOUNDS = [[-108, -40, 11, 2.6], [-92, -44, 10, 2.2], [-74, -38, 13, 3.4], [-60, -46, 9, 2], [-112, -20, 9, 1.8], [-98, -24, 8, 1.5], [-82, -18, 12, 2.8], [-64, -20, 10, 2.4], [-106, 2, 12, 3], [-88, 4, 8, 1.6], [-70, 2, 11, 2.2]];
export function terrain(x, z) {
  let h = 0; for (const a of HILLS) h += bump(x, z, ...a); for (const a of MOUNDS) h += bump(x, z, ...a);
  // Đoạn đường gợn sóng cho xe địa hình
  if (x > -118 && x < -54 && z > 10 && z < 28) h += 0.32 * (1 - Math.cos(((x + 118) / 64) * Math.PI * 2 * 9)) * smooth(10, 13, z) * smooth(28, 25, z) * smooth(-118, -112, x) * smooth(-54, -60, x);
  return h * smooth(0, 16, Math.min(x - BOX.x0, BOX.x1 - x, z - BOX.z0, BOX.z1 - z));
}
// Dốc nhảy, dir: hướng chạy lên dốc (0 là +z, 1 là +x, 2 là -z, 3 là -x). table: có mặt bằng và đường xuống
export const RAMPS = [
  { x: -22, z: 22, w: 7, l: 11, h: 1.7, dir: 2 }, { x: -22, z: -14, w: 7, l: 11, h: 1.7, dir: 0 },
  { x: -36, z: -6, w: 6, l: 22, h: 2.1, dir: 2, table: true }, { x: -8, z: -34, w: 8, l: 14, h: 2.6, dir: 2 }, { x: -8, z: 10, w: 6, l: 8, h: 1, dir: 2 },
];
const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const profile = (r, t) => r.h * (r.table ? Math.min(1, t / 0.32, (1 - t) / 0.32) : t ** 1.15);
export function rampAt(x, z) {
  let h = 0;
  for (const r of RAMPS) { const [dx, dz] = DIR[r.dir], a = (x - r.x) * dx + (z - r.z) * dz, b = (x - r.x) * dz - (z - r.z) * dx, t = a / r.l + 0.5; if (t >= 0 && t <= 1 && Math.abs(b) <= r.w / 2) h = Math.max(h, profile(r, t)); }
  return h;
}
export const height = (x, z) => Math.max(terrain(x, z), rampAt(x, z));
export function surface(x, z) {
  if (inside(PADDOCK, x, z) || inside(DRIFT, x, z) || LINKS.some((l) => inside(l, x, z)) || rampAt(x, z) > 0) return 'road';
  if (nearest(x, z).d < ROAD + 0.9) return 'road';
  return inside(DIRT, x, z) ? 'dirt' : 'grass';
}
// Tường bên hông và mặt sau của dốc, để xe không leo ngang lên
export function rampWalls() {
  const out = [];
  for (const r of RAMPS) {
    const [dx, dz] = DIR[r.dir], put = (a, b, la, lb, h) => { const x = r.x + dx * a + dz * b, z = r.z + dz * a - dx * b, w = Math.abs(dx) * la + Math.abs(dz) * lb, d = Math.abs(dz) * la + Math.abs(dx) * lb; out.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }); };
    const n = 6; for (let i = 0; i < n; i++) { const h = Math.min(profile(r, i / n), profile(r, (i + 1) / n)) - 0.05; if (h > 0.35) for (const s of [-1, 1]) put(((i + 0.5) / n - 0.5) * r.l, (s * (r.w - 0.2)) / 2, r.l / n, 0.2, h); }
    if (!r.table) put(r.l / 2 - 0.1, 0, 0.2, r.w, r.h * 0.5);
  }
  return out;
}
// Bấm giờ: phải đi qua đủ bốn chặng theo đúng chiều mới tính một vòng
export function newLap() { return { on: false, time: 0, next: 1, last: null, p: null }; }
export function stepLap(l, progress, onRoad, dt) {
  const was = l.p; l.p = progress; if (l.on) l.time += dt; if (was === null) return null;
  const fwd = was > 0.9 && progress < 0.1, back = was < 0.1 && progress > 0.9;
  if (back) { l.on = false; l.time = 0; l.next = 1; return null; }
  if (fwd && onRoad) { const done = l.on && l.next === 4 ? l.time : null; if (done) l.last = done; l.on = true; l.time = 0; l.next = 1; return done ? { lap: done } : { start: true }; }
  if (l.on && l.next < 4 && onRoad && progress >= l.next / 4 && progress < l.next / 4 + 0.12) { l.next++; return { sector: l.next - 1 }; }
  return null;
}
export const lapText = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
