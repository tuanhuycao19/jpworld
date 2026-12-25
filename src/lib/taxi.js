// Lộ trình taxi: vào ngã tư, rẽ trái, ra cuối đường, quay đầu rồi lặp lại, đi đủ bốn con đường (xe chạy bên trái).
const LANE = 3, END = 66, IN = 7, R = IN - LANE, RUN = END - IN, ARC = (Math.PI / 2) * R, UTURN = Math.PI * LANE;
export const QUARTER = RUN * 2 + ARC + UTURN, LOOP = QUARTER * 4;
export const LINE = END - 13.5; // vạch dừng trước đèn, tính từ đầu mỗi chặng
const wrap = (s) => ((s % LOOP) + LOOP) % LOOP;
export const ahead = (from, to) => wrap(to - from);
export function routeAt(s) {
  s = wrap(s); const q = Math.min(3, Math.floor(s / QUARTER)); let u = s - q * QUARTER, x, z, fx, fz;
  if (u < RUN) { x = END - u; z = LANE; fx = -1; fz = 0; }
  else if ((u -= RUN) < ARC) { const a = u / R; x = IN - R * Math.sin(a); z = IN - R * Math.cos(a); fx = -Math.cos(a); fz = Math.sin(a); }
  else if ((u -= ARC) < RUN) { x = LANE; z = IN + u; fx = 0; fz = 1; }
  else { const a = (u - RUN) / LANE; x = LANE * Math.cos(a); z = END + LANE * Math.sin(a); fx = -Math.sin(a); fz = Math.cos(a); }
  for (let i = 0; i < q; i++) { [x, z] = [-z, x]; [fx, fz] = [-fz, fx]; }
  return { x, z, ry: Math.atan2(fx, fz) };
}
// Chỗ được đón, trả khách: xa ngã tư, vạch sang đường và chỗ quay đầu
export const canStop = (s) => { const u = wrap(s) % QUARTER, out = u - RUN - ARC; return (u > 4 && u < 46) || (out > 10 && out < 52); };
export function nextStop(s, min = 0) { let d = min; while (!canStop(s + d)) d += 0.5; return wrap(s + d); }
export function nearestStop(x, z) { let b = 1e9, at = 0; for (let s = 0; s < LOOP; s += 0.5) { if (!canStop(s)) continue; const p = routeAt(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; at = s; } } return { s: at, d: Math.sqrt(b) }; }

const CRUISE = 7.5, BRAKE = 2.4, halt = (d) => Math.sqrt(2 * BRAKE * Math.max(0, d));
export const newTaxi = (s) => ({ s, v: 0, goal: null, wait: 0, side: 0, stuck: 0, free: 0, fare: false });
export const brakeRoom = (t) => (t.v * t.v) / (2 * BRAKE) + 3;
// light(axis) trả về 'go' | 'mid' | 'stop'; blocks: vật cản { x, z, r, pad }. Trả về true đúng lúc vừa dừng ở goal
export function stepTaxi(t, dt, light, blocks) {
  let max = CRUISE, held = false; const u = wrap(t.s) % QUARTER, q = Math.floor(wrap(t.s) / QUARTER), curve = (from, len, v) => { const d = from - u; if (d + len > 0) max = Math.min(max, Math.sqrt(v * v + 2 * BRAKE * Math.max(0, d))); }; curve(RUN, ARC, 4); curve(RUN * 2 + ARC, UTURN, 3);
  const line = LINE - u; if (line > -0.3 && light(q % 2 ? 'z' : 'x') !== 'go' && line > (t.v * t.v) / 10 - 0.3) max = Math.min(max, halt(line - 0.05));
  if (t.free > 0) t.free -= dt; else for (let d = 1.5; d < 17; d += 0.75) { const p = routeAt(t.s + d); if (blocks.some((b) => (b.x - p.x) ** 2 + (b.z - p.z) ** 2 < b.r * b.r && ((held = true), (max = Math.min(max, halt(d - b.pad))), true))) break; }
  // Kẹt quá lâu thì đi tiếp để không tắc cả phố
  if (held && t.v < 0.1) { if ((t.stuck += dt) > 14) { t.stuck = 0; t.free = 3; } } else t.stuck = 0;
  if (t.wait > 0) { t.wait -= dt; max = 0; }
  let left = Infinity; if (t.goal !== null) { left = ahead(t.s, t.goal); max = Math.min(max, Math.max(0.25, halt(left))); if (held && max <= 0.25) max = 0; }
  t.v += Math.max(-9 * dt, Math.min(1.8 * dt, max - t.v)); if (t.v < 0.01) t.v = 0;
  const near = (t.goal !== null && left < 16) || t.wait > 0; t.side += ((near ? 1.35 : 0) - t.side) * Math.min(1, dt * Math.min(2, t.v * 0.35 + 0.1));
  const step = t.v * dt; if (t.goal !== null && step >= left - 0.02) { t.s = t.goal; t.v = 0; t.goal = null; return true; } t.s = wrap(t.s + step); return false;
}
