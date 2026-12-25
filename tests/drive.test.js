import { it, expect, describe } from 'vitest';
import { VEHICLES, vehicleById } from '../src/data/vehicles.js';
import { newState, stepVehicle, collideWorld, collidePair } from '../src/lib/drive.js';
import { track, N, ROAD, BOX, PADDOCK, DRIFT, DIRT, RAMPS, inside, terrain, height, surface, rampAt, rampWalls, newLap, stepLap, nearest, lapText } from '../src/lib/track.js';

const flat = { height: () => 0, surface: () => 'road' }, idle = { throttle: 0, steer: 0, hand: false }, dt = 1 / 120;
const run = (s, k, input, sec, w = flat) => { for (let t = 0; t < sec; t += dt) stepVehicle(s, k, { ...idle, ...input }, dt, w); return s; };

describe('đường đua', () => {
  it('khép kín, đủ dài, nằm trọn trong khu và không tự cắt', () => {
    expect(track.length).toBeGreaterThan(900);
    track.pts.forEach((p, i) => { const q = track.pts[(i + 1) % N]; expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(track.step * 1.05); expect(p.x - ROAD - 8).toBeGreaterThan(BOX.x0); expect(p.x + ROAD + 8).toBeLessThan(BOX.x1); expect(Math.abs(p.z) + ROAD + 8).toBeLessThan(BOX.z1);
      expect(Math.abs(1 / (p.k || 1e-9))).toBeGreaterThan(ROAD * 2);
      for (let j = i + 25; j < i + N - 25; j++) { const r = track.pts[j % N]; expect(Math.hypot(p.x - r.x, p.z - r.z) > ROAD * 2 + 6).toBe(true); }
      for (const a of [PADDOCK, DRIFT, DIRT]) expect(inside(a, p.x, p.z, ROAD)).toBe(false); });
  });
  it('nền phẳng ở bãi xe và sân drift', () => { for (const a of [PADDOCK, DRIFT]) for (let i = -0.5; i <= 0.5; i += 0.1) for (let j = -0.5; j <= 0.5; j += 0.1) expect(terrain(a.x + i * a.w, a.z + j * a.d)).toBeLessThan(0.01); });
  it('một vòng chỉ tính khi đi đủ các chặng', () => {
    const l = newLap(); let out = []; for (let i = -5; i <= N + 5; i++) { const e = stepLap(l, (((i % N) + N) % N) / N, true, 0.1); if (e?.lap) out.push(e.lap); } expect(out.length).toBe(1); expect(out[0]).toBeCloseTo(N * 0.1);
    const c = newLap(); out = []; for (const p of [0.95, 0.02, 0.3, 0.1, 0.95, 0.02]) if (stepLap(c, p, true, 1)?.lap) out.push(1); expect(out).toEqual([]); expect(lapText(65.5)).toBe('1:05.50');
  });
});
describe.each(VEHICLES)('$id', (k) => {
  it('đạt gần tốc độ tối đa và không vượt quá', () => { const s = run(newState(0, 0, 0), k, { throttle: 1 }, 45); expect(s.u).toBeGreaterThan(k.top * 0.85); expect(s.u).toBeLessThanOrEqual(k.top * 1.001); expect(Math.abs(s.x)).toBeLessThan(1e-6); expect(s.y).toBeCloseTo(0); });
  it('phanh dừng hẳn, đạp lùi thì lùi', () => { const s = run(newState(0, 0, 0), k, { throttle: 1 }, 5); run(s, k, { throttle: -1 }, 1); const v = s.u; expect(v).toBeLessThan(k.top * 0.8); run(s, k, { throttle: -1 }, 12); expect(s.u).toBeLessThan(-1); expect(s.u).toBeGreaterThan(-9.5); run(s, k, {}, 15); expect(s.u).toBe(0); });
  it('đánh lái trái thì quay trái, không văng số', () => { const s = run(newState(0, 0, 0), k, { throttle: 1 }, 6); run(s, k, { throttle: 0.5, steer: 1 }, 1); expect(s.ry).toBeGreaterThan(0.1); expect(s.x).toBeGreaterThan(0); run(s, k, { throttle: 1, steer: -1, hand: true }, 20); for (const v of Object.values(s)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true); expect(Math.hypot(s.vx, s.vz)).toBeLessThan(k.top); });
  it('chạy trên cỏ chậm hơn hoặc bằng trên đường', () => { const s = run(newState(0, 0, 0), k, { throttle: 1 }, 45, { height: () => 0, surface: () => 'grass' }); expect(s.u).toBeLessThan(k.top); expect(s.u).toBeGreaterThan(8); });
  it('không xuyên tường và không ra khỏi khu', () => { const s = newState(0, 0, 0), wall = [{ x0: -30, x1: 30, z0: 40, z1: 41, h: 5 }]; for (let t = 0; t < 12; t += dt) { stepVehicle(s, k, { throttle: 1, steer: 0, hand: false }, dt, flat); collideWorld(s, k, wall, [], BOX); expect(s.z + k.hull[0][0]).toBeLessThan(40.6); } });
});
it('bay lên khi hết dốc rồi tiếp đất', () => {
  const k = vehicleById('sports'), r = RAMPS[0], w = { height, surface }, walls = rampWalls(), s = newState(r.x, r.z + 26, Math.PI); let top = 0, air = 0;
  for (let t = 0; t < 4; t += dt) { stepVehicle(s, k, { throttle: t < 3 ? 1 : 0, steer: 0, hand: false }, dt, w); collideWorld(s, k, walls, [], BOX); top = Math.max(top, s.y); air = Math.max(air, s.air); }
  expect(top).toBeGreaterThan(r.h); expect(top).toBeLessThan(8); expect(air).toBeGreaterThan(0.3); expect(s.y).toBeLessThan(2.5); expect(s.z).toBeLessThan(r.z);
});
it('không leo lên dốc từ phía sau', () => { const k = vehicleById('sports'), r = RAMPS[0], w = { height, surface }, walls = rampWalls(), s = newState(r.x, r.z - 20, 0); for (let t = 0; t < 4; t += dt) { stepVehicle(s, k, { throttle: 0.4, steer: 0, hand: false }, dt, w); collideWorld(s, k, walls, [], BOX); expect(s.y).toBeLessThan(0.9); } expect(s.z).toBeLessThan(r.z - r.l / 2); });
it('hai xe đâm nhau thì đẩy nhau ra', () => { const a = vehicleById('bus'), b = vehicleById('kart'), s = newState(0, 0, 0), q = newState(0, 12, 0); for (let t = 0; t < 5; t += dt) { stepVehicle(s, a, { ...idle, throttle: 1 }, dt, flat); stepVehicle(q, b, idle, dt, flat); collidePair(s, a, q, b); } expect(q.z).toBeGreaterThan(14); expect(q.z - s.z).toBeGreaterThan(3); });
it('nhận đúng loại mặt đường', () => { expect(surface(0, 104)).toBe('road'); expect(surface(PADDOCK.x, PADDOCK.z)).toBe('road'); expect(surface(-86, -12)).toBe('dirt'); expect(surface(0, 125)).toBe('grass'); expect(nearest(0, 104).i).toBe(0); expect(rampAt(RAMPS[0].x, RAMPS[0].z)).toBeGreaterThan(0.5); });
