// Tuyến vòng: hình vuông bo góc, chạy theo chiều kim đồng hồ khi nhìn từ trên xuống.
export const HALF = 73, RADIUS = 16;
const S = HALF - RADIUS, STRAIGHT = S * 2, SIDE = STRAIGHT + (Math.PI / 2) * RADIUS;
export const LENGTH = SIDE * 4;
export const STATION = S + 30; // quãng đường tới nhà ga (x = 30, cạnh bắc)
export function pointAt(s) {
  s = ((s % LENGTH) + LENGTH) % LENGTH; const q = Math.min(3, Math.floor(s / SIDE)), u = s - q * SIDE; let x, z;
  if (u < STRAIGHT) { x = u - S; z = -HALF; } else { const a = (u - STRAIGHT) / RADIUS; x = S + RADIUS * Math.sin(a); z = -S - RADIUS * Math.cos(a); }
  for (let i = 0; i < q; i++) [x, z] = [-z, x];
  return { x, z };
}
// Vị trí tâm và góc quay của một toa, tính từ hai giá chuyển hướng
export function carAt(s, base = 6) { const a = pointAt(s - base / 2), b = pointAt(s + base / 2); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, ry: Math.atan2(a.z - b.z, b.x - a.x) }; }

export const DWELL = 7, SPEED = 14, BRAKE = 1.6;
export const newTrain = (s = STATION - 150) => ({ s, v: SPEED, wait: 0 });
export function stepTrain(t, dt) {
  if (t.wait > 0) { t.wait -= dt; return; }
  const left = (((STATION - t.s) % LENGTH) + LENGTH) % LENGTH, max = Math.min(SPEED, Math.sqrt(2 * BRAKE * left) + 0.25);
  t.v = Math.min(max, t.v + 1.8 * dt); const step = t.v * dt;
  if (left > 0 && step >= left) { t.s = STATION + 1e-6; t.v = 0; t.wait = DWELL; } else t.s = (t.s + step) % LENGTH;
}
