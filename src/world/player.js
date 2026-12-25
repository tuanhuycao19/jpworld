import * as THREE from 'three';
import { makeCharacter } from './characters.js';
import { BOUND } from './city.js';

export function createPlayer(scene, camera, canvas, colliders, look) {
  let ch = makeCharacter(look); scene.add(ch.root);
  const pos = new THREE.Vector3(-8.5, 0, -16), keys = new Set(), joy = { x: 0, y: 0 }, tmp = new THREE.Vector3(); const cam = { yaw: Math.PI + 0.5, pitch: 0.24, dist: 7 }, town = { colliders, box: { x0: -BOUND, x1: BOUND, z0: -66, z1: BOUND }, ground: () => 0 }; let vy = 0, ry = 0, speed = 0, cur = 7, enabled = false, world = town, floor = 0; pos.set(-9, 0, -4);
  const R = 0.38, touch = new Map();
  addEventListener('keydown', (e) => { if (!enabled || e.target.closest?.('input,select,dialog')) return; keys.add(e.code); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && pos.y <= floor + 0.02 && !e.repeat) vy = 6.2; });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (e) => { touch.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer đã kết thúc */ } });
  canvas.addEventListener('pointermove', (e) => {
    const p = touch.get(e.pointerId); if (!p) return;
    if (touch.size === 2) { const o = [...touch.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); cam.dist = THREE.MathUtils.clamp((cam.dist * d0) / Math.max(1, d1), 3, 14); }
    else { cam.yaw -= (e.clientX - p[0]) * 0.0055; cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - p[1]) * 0.004, -0.12, 1.1); }
    p[0] = e.clientX; p[1] = e.clientY;
  });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, (e) => touch.delete(e.pointerId));
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = THREE.MathUtils.clamp(cam.dist * (1 + e.deltaY * 0.001), 3, 14); }, { passive: false });
  const down = (...c) => c.some((x) => keys.has(x));
  const collide = (circles) => {
    for (const c of world.colliders) {
      if (pos.y > c.h) continue; const nx = THREE.MathUtils.clamp(pos.x, c.x0, c.x1), nz = THREE.MathUtils.clamp(pos.z, c.z0, c.z1), dx = pos.x - nx, dz = pos.z - nz, d = Math.hypot(dx, dz);
      if (d >= R) continue; if (d > 1e-6) { pos.x = nx + (dx / d) * R; pos.z = nz + (dz / d) * R; continue; }
      const m = [pos.x - c.x0, c.x1 - pos.x, pos.z - c.z0, c.z1 - pos.z], i = m.indexOf(Math.min(...m)); if (i === 0) pos.x = c.x0 - R; else if (i === 1) pos.x = c.x1 + R; else if (i === 2) pos.z = c.z0 - R; else pos.z = c.z1 + R;
    }
    for (const c of circles) { if (pos.y > (c.h ?? 99)) continue; const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz) || 1, r = R + c.r; if (d < r) { pos.x = c.x + (dx / d) * r; pos.z = c.z + (dz / d) * r; } }
    const b = world.box; pos.x = THREE.MathUtils.clamp(pos.x, b.x0, b.x1); pos.z = THREE.MathUtils.clamp(pos.z, b.z0, b.z1);
  };
  return {
    pos, joy, cam, get ch() { return ch; }, get ry() { return ry; }, set ry(v) { ry = v; }, setWorld(w) { world = w ?? town; }, get speed() { return speed; },
    enable(v) { enabled = v; if (!v) { keys.clear(); joy.x = joy.y = 0; } },
    stop() { keys.clear(); },
    setLook(l) { scene.remove(ch.root); ch = makeCharacter(l); scene.add(ch.root); },
    face(p) { ry = Math.atan2(p.x - pos.x, p.z - pos.z); },
    teleport(x, z, a) { floor = world.ground(x, z); pos.set(x, floor, z); vy = 0; ry = a; cam.yaw = a; ch.head.visible = true; }, view(a, b, d) { cam.yaw = a; cam.pitch = b; cam.dist = cur = d; },
    update(dt, t, circles, focus) {
      const { yaw, pitch, dist } = cam;
      let x = 0, z = 0; if (enabled) { x = +down('KeyD', 'ArrowRight') - +down('KeyA', 'ArrowLeft') + joy.x; z = +down('KeyW', 'ArrowUp') - +down('KeyS', 'ArrowDown') - joy.y; }
      const len = Math.min(1, Math.hypot(x, z)), run = down('ShiftLeft', 'ShiftRight') || Math.hypot(joy.x, joy.y) > 0.92; speed += (len * (run ? 9 : 5) - speed) * Math.min(1, dt * 10); if (speed < 0.02) speed = 0;
      if (len > 0.05) { const a = yaw + Math.atan2(-x, z), d = Math.atan2(Math.sin(a - ry), Math.cos(a - ry)); ry += d * Math.min(1, dt * 11); const n = Math.max(1, Math.ceil((speed * dt) / 0.25)); for (let i = 0; i < n; i++) { pos.x += (Math.sin(a) * speed * dt) / n; pos.z += (Math.cos(a) * speed * dt) / n; collide(circles); } } else collide(circles);
      const was = floor; floor = world.ground(pos.x, pos.z); if (vy <= 0 && pos.y <= was + 0.02 && pos.y - floor < 0.35) pos.y = floor; vy -= 16 * dt; pos.y = Math.max(floor, pos.y + vy * dt); if (pos.y === floor) vy = 0;
      ch.root.position.copy(pos); ch.root.rotation.y = ry; ch.animate(dt, speed, t);
      const want = focus ? 4.2 : dist, tgt = tmp.set(pos.x, pos.y + 1.55, pos.z); if (focus) tgt.lerp(new THREE.Vector3(focus.x, 1.5, focus.z), 0.5);
      const cp = Math.cos(pitch), dx = -Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = -Math.cos(yaw) * cp; let free = want;
      for (let s = 0.6; s <= want; s += 0.25) { const cx = tgt.x + dx * s, cy = tgt.y + dy * s, cz = tgt.z + dz * s; if (cy < world.ground(cx, cz) + 0.25 || world.colliders.some((c) => c.x1 - c.x0 > 1.5 && c.z1 - c.z0 > 0.6 && cy < c.h && cx > c.x0 - 0.3 && cx < c.x1 + 0.3 && cz > c.z0 - 0.3 && cz < c.z1 + 0.3)) { free = Math.max(0.9, s - 0.3); break; } }
      cur += (free - cur) * Math.min(1, dt * (free < cur ? 16 : 4)); camera.position.set(tgt.x + dx * cur, tgt.y + dy * cur, tgt.z + dz * cur); camera.lookAt(tgt); ch.root.visible = cur > 1.2;
    },
  };
}
