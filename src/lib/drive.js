// Vật lý lái xe kiểu trò chơi: xe bám đường theo hướng bánh, trượt khi vượt quá độ bám, bay khi rời dốc.
const G = 12.5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const newState = (x, z, ry) => ({ x, z, y: 0, ry, vx: 0, vz: 0, vy: 0, w: 0, u: 0, slip: 0, steer: 0, pitch: 0, roll: 0, air: 0, squat: 0, lean: 0, dip: 0, spin: 0, gear: 1, rpm: 0, hit: 0, land: 0, surf: 'road' });

export function stepVehicle(s, k, i, dt, world) {
  const sn = Math.sin(s.ry), cs = Math.cos(s.ry); let u = s.vx * sn + s.vz * cs, v = s.vx * cs - s.vz * sn; const u0 = u;
  const f = k.base / 2, wh = (a, b) => world.height(s.x + sn * a + cs * b, s.z + cs * a - sn * b);
  const fl = wh(f, k.half), fr = wh(f, -k.half), rl = wh(-f, k.half), rr = wh(-f, -k.half), g = (fl + fr + rl + rr) / 4, gp = clamp((fl + fr - rl - rr) / 2 / k.base, -1, 1), gr = k.two ? 0 : clamp((fl + rl - fr - rr) / 2 / (k.half * 2), -1, 1);
  const lim = k.steer / (1 + (u / 17) ** 2), rate = (Math.abs(i.steer) < 0.05 ? 3.4 : 2.4) * k.steer; s.steer += clamp(clamp(i.steer, -1, 1) * lim - s.steer, -rate * dt * 2, rate * dt * 2);
  s.surf = world.surface(s.x, s.z); const soft = s.surf === 'road' ? 0 : (s.surf === 'dirt' ? 0.7 : 1) * (1 - k.off), grounded = s.y <= g + 0.06;
  if (grounded) {
    const mu = k.grip * (1 - soft * 0.5), top = k.top * (1 - soft * 0.6), t = clamp(i.throttle, -1, 1); let a = 0;
    if (t > 0.02) a = u < -0.5 ? k.brake * t : k.accel * t * (1 - soft * 0.4) * clamp((1 - (u / top) ** 3) / (1 + (Math.max(0, u) / k.top) * 1.1), -0.6, 1);
    else if (t < -0.02) a = u > 0.5 ? k.brake * t * (1 - soft * 0.35) : k.accel * 0.5 * t * clamp(1 + u / Math.min(9, k.top * 0.25), 0, 1);
    else a = -Math.sign(u) * Math.min(Math.abs(u) / dt, 0.8 + 0.035 * Math.abs(u) + soft * 2.5);
    if (i.hand) a -= Math.sign(u) * Math.min(Math.abs(u) / dt, k.brake * 0.42);
    u += (a - G * 0.75 * gp) * dt; if (t === 0 && Math.abs(u) < 0.45 && Math.abs(gp) < 0.35) u = 0;
    const cap = (mu * G * (i.hand ? 1.7 : 1)) / Math.max(1, Math.abs(u)), want = clamp((u * Math.tan(s.steer) * (i.hand ? 1.5 : 1)) / k.base, -cap, cap); s.w += (want - s.w) * Math.min(1, dt * (i.hand ? 5 : 10));
    const hold = mu * G * (i.hand ? 0.35 : Math.abs(v) > 2.5 ? 0.75 : 1) * dt; v -= clamp(v, -hold, hold);
    s.vx = sn * u + cs * v; s.vz = cs * u - sn * v;
    if (s.air > 0.25) { s.land = Math.min(1, -s.vy / 9); s.dip = Math.min(s.dip, -0.16 * s.land); } else s.land = 0; s.air = 0;
    s.pitch += (Math.atan(gp) - s.pitch) * Math.min(1, dt * 14); s.roll += (Math.atan(gr) - s.roll) * Math.min(1, dt * 14);
    const rise = Math.hypot(s.vx, s.vz) < 0.05 ? 0 : clamp(gp * u * 1.2, -30, 30); s.vy = Math.max(s.vy, rise);
    s.y += clamp(g - s.y, -1, Math.max(5, Math.abs(u) * 0.7) * dt);
  } else { s.air += dt; s.land = 0; s.w *= 1 - dt * 0.4; s.pitch += (Math.atan2(s.vy, Math.max(6, Math.abs(u))) * 0.5 - s.pitch) * dt * 1.6; s.roll *= 1 - dt * 1.5; }
  s.vy -= G * dt; s.y += s.vy * dt; if (s.y < g) { s.y = Math.max(s.y, s.y + clamp(g - s.y, 0, Math.max(5, Math.abs(u) * 0.7) * dt)); if (g - s.y < 0.25) s.y = g; if (s.vy < 0) s.vy = grounded ? 0 : s.vy; }
  s.x += s.vx * dt; s.z += s.vz * dt; s.ry += s.w * dt; s.u = u; s.slip = grounded ? Math.abs(v) : 0;
  // Nhún theo ga, phanh và lực ly tâm (chỉ để hiển thị)
  const acc = clamp((u - u0) / dt, -14, 14), side = clamp(u * s.w, -16, 16); s.squat += (acc * 0.0045 - s.squat) * Math.min(1, dt * 7); s.lean += ((k.two ? -Math.atan(side / G) : side * 0.0055) - s.lean) * Math.min(1, dt * 7); s.dip += (0 - s.dip) * Math.min(1, dt * 6);
  s.spin += (i.hand && u > 1 ? 0 : u) * dt;
  const r = Math.min(0.999, Math.abs(u) / k.top) ** 0.8 * k.gears; s.gear = u < -0.3 ? -1 : 1 + Math.floor(r); const rpm = k.gears === 1 ? r : 0.32 + (r % 1) * 0.68; s.rpm += ((grounded ? Math.max(0.12, Math.abs(u) < 0.5 ? Math.abs(i.throttle) * 0.35 : rpm) : 0.95 * Math.max(0.2, i.throttle)) - s.rpm) * Math.min(1, dt * 9);
}

// Đẩy xe ra khỏi vật cản theo pháp tuyến (nx, nz) và làm mất vận tốc đâm vào
function resolve(s, o, nx, nz, depth, share = 1, vn = s.vx * nx + s.vz * nz, bounce = 0.3) {
  s.x += nx * depth * share; s.z += nz * depth * share; if (vn >= 0) return;
  const j = -vn * (1 + bounce) * share; s.vx += nx * j; s.vz += nz * j; s.hit = Math.max(s.hit, -vn);
  s.w = clamp(s.w + (Math.cos(s.ry) * o * nx - Math.sin(s.ry) * o * nz) * j * 0.1, -2.5, 2.5);
}
export function collideWorld(s, k, colliders, circles, box) {
  for (const [o, r] of k.hull) {
    const p = () => [s.x + Math.sin(s.ry) * o, s.z + Math.cos(s.ry) * o], y = s.y + Math.sin(s.pitch) * o;
    for (const c of colliders) {
      if (y > c.h) continue; const [x, z] = p(); if (x < c.x0 - r || x > c.x1 + r || z < c.z0 - r || z > c.z1 + r) continue;
      const dx = x - clamp(x, c.x0, c.x1), dz = z - clamp(z, c.z0, c.z1), d = Math.hypot(dx, dz); if (d >= r) continue;
      if (d > 1e-6) resolve(s, o, dx / d, dz / d, r - d);
      else { const m = [x - c.x0, c.x1 - x, z - c.z0, c.z1 - z], i = m.indexOf(Math.min(...m)); resolve(s, o, [-1, 1, 0, 0][i], [0, 0, -1, 1][i], m[i] + r); }
    }
    for (const c of circles) { if (y > (c.h ?? 9)) continue; const [x, z] = p(), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1e-6; if (d < r + c.r) resolve(s, o, dx / d, dz / d, r + c.r - d, 1, undefined, c.soft ? 0.05 : 0.3); }
    const [x, z] = p(); if (x < box.x0 + r) resolve(s, o, 1, 0, box.x0 + r - x); if (x > box.x1 - r) resolve(s, o, -1, 0, x - box.x1 + r); if (z < box.z0 + r) resolve(s, o, 0, 1, box.z0 + r - z); if (z > box.z1 - r) resolve(s, o, 0, -1, z - box.z1 + r);
  }
}
export function collidePair(a, ka, b, kb) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > 14 || Math.abs(a.y - b.y) > 1.6) return;
  for (const [o, r] of ka.hull) for (const [q, e] of kb.hull) {
    const dx = a.x + Math.sin(a.ry) * o - b.x - Math.sin(b.ry) * q, dz = a.z + Math.cos(a.ry) * o - b.z - Math.cos(b.ry) * q, d = Math.hypot(dx, dz) || 1e-6; if (d >= r + e) continue;
    const nx = dx / d, nz = dz / d, vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, m = ka.mass + kb.mass; resolve(a, o, nx, nz, r + e - d, kb.mass / m, vn); resolve(b, q, -nx, -nz, r + e - d, ka.mass / m, vn);
  }
}
