import * as THREE from 'three';
import { VEHICLES } from '../data/vehicles.js';
import { makeVehicle } from './vehicles.js';
import { carMaterials } from './kit.js';
import { buildPark, bay, PARK_X } from './park.js';
import { newState, stepVehicle, collideWorld, collidePair } from '../lib/drive.js';
import { track, BOX, N, ROAD, height, surface, nearest, newLap, stepLap } from '../lib/track.js';
import { createEngine } from '../lib/engine.js';
import { glowTexture } from './textures.js';

const clamp = THREE.MathUtils.clamp, STEP = 1 / 120;
export function createDriving({ scene, camera, player, lite, mount, on }) {
  const park = buildPark(lite, mount); scene.add(park.root);
  const cars = VEHICLES.map((k, i) => { const b = bay(i), v = makeVehicle(k, lite), s = newState(b.x, b.z, 0); park.root.add(v.root); v.pose(s); return { k, v, s, home: b }; });
  const engine = createEngine(), world = { height, surface }, keys = new Set(), touch = { gas: 0, hand: false, horn: false }, tmp = new THREE.Vector3(), eye = new THREE.Vector3(), look = new THREE.Vector3(), q = new THREE.Quaternion();
  let cur = null, view = 0, lights = false, siren = false, night = 0, acc = 0, cheer = 0, lap = newLap(), off = 0, heading = 0, idle = 9, lastYaw = 0, first = true, reach = 6, hitWait = 0;

  // Đèn pha chiếu xuống đường (chỉ một nguồn sáng cho xe đang lái)
  const beam = new THREE.SpotLight('#fff0cf', 0, 70, 0.52, 0.7, 1.1); park.root.add(beam, beam.target);
  // Vết lốp
  const MARKS = lite ? 260 : 700, marks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0d0e12', transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), MARKS), o3 = new THREE.Object3D(); marks.count = 0; marks.frustumCulled = false; park.root.add(marks); let mi = 0; const trail = [null, null];
  const mark = (j, x, z, w) => { const p = trail[j]; if (!p) { trail[j] = [x, z]; return; } const d = Math.hypot(x - p[0], z - p[1]); if (d < 0.4) return; trail[j] = [x, z]; if (d > 3) return; const mx = (x + p[0]) / 2, mz = (z + p[1]) / 2; o3.position.set(mx, height(mx, mz) + 0.075, mz); o3.rotation.set(0, Math.atan2(x - p[0], z - p[1]), 0); o3.scale.set(w, 1, d + 0.08); o3.updateMatrix(); marks.setMatrixAt(mi, o3.matrix); mi = (mi + 1) % MARKS; marks.count = Math.max(marks.count, mi || MARKS); marks.instanceMatrix.needsUpdate = true; };
  // Khói lốp và bụi
  const P = lite ? 70 : 160, pos = new Float32Array(P * 3).fill(-99), pc = new Float32Array(P * 4), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 4)); const dust = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTexture(), size: 2.6, vertexColors: true, transparent: true, depthWrite: false })); dust.frustumCulled = false; park.root.add(dust); const puffs = Array.from({ length: P }, () => ({ t: 0, vx: 0, vy: 0, vz: 0, max: 1 })); let pi = 0; const COL = { road: [0.86, 0.87, 0.9], dirt: [0.62, 0.47, 0.32], grass: [0.6, 0.62, 0.42] };
  const puff = (x, y, z, c, a, vx, vz) => { const p = puffs[pi]; pos.set([x, y, z], pi * 3); pc.set([...COL[c], a], pi * 4); Object.assign(p, { t: 1, a, max: 0.7 + Math.random() * 0.6, vx: vx + (Math.random() - 0.5), vy: 0.7 + Math.random() * 0.8, vz: vz + (Math.random() - 0.5) }); pi = (pi + 1) % P; };

  const down = (...c) => c.some((x) => keys.has(x)), busy = (e) => e.target.closest?.('input,select,dialog');
  addEventListener('keydown', (e) => { if (!cur || busy(e) || document.querySelector('dialog')) return; keys.add(e.code); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const input = () => { const j = player.joy; return { throttle: clamp(+down('KeyW', 'ArrowUp') - +down('KeyS', 'ArrowDown') + touch.gas - (Math.abs(j.y) > 0.15 ? j.y * 1.15 : 0), -1, 1), steer: clamp(+down('KeyA', 'ArrowLeft') - +down('KeyD', 'ArrowRight') - (Math.abs(j.x) > 0.12 ? j.x : 0), -1, 1), hand: down('Space') || touch.hand }; };
  const still = { throttle: 0, steer: 0, hand: false };
  const clip = (d) => { // không để camera chui vào tường
    let free = 1; for (let i = 3; i <= 12; i++) { const t = i / 12, x = look.x + d.x * t, y = look.y + d.y * t, z = look.z + d.z * t; if (park.walk.colliders.some((c) => c.x1 - c.x0 > 1.5 && c.z1 - c.z0 > 0.6 && y < c.h && x > c.x0 - 0.3 && x < c.x1 + 0.3 && z > c.z0 - 0.3 && z < c.z1 + 0.3)) { free = (i - 1) / 12; break; } } return free; };

  const api = {
    park, cars, get current() { return cur; }, get view() { return view; }, get lap() { return lap; }, get siren() { return siren; }, touch,
    setNight(n) { night = n; lights = n > 0.4; park.setNight(n); },
    // Các vòng tròn va chạm của xe cho người đi bộ
    circles: () => cars.flatMap(({ k, s }) => k.hull.map(([o, r]) => ({ x: s.x + Math.sin(s.ry) * o + PARK_X, z: s.z + Math.cos(s.ry) * o, r: r * 0.92 }))),
    near(p) { let b = null, m = 1.7; for (const c of cars) for (const [o, r] of c.k.hull) { const d = Math.hypot(c.s.x + Math.sin(c.s.ry) * o + PARK_X - p.x, c.s.z + Math.cos(c.s.ry) * o - p.z) - r - 0.38; if (d < m) { m = d; b = c; } } return b; },
    enter(c) { cur = c; c.v.sit(player.ch); lap = newLap(); keys.clear(); off = 0; idle = 9; first = true; lastYaw = player.cam.yaw; player.cam.pitch = 0.2; engine.start(c.k); siren = false; trail.fill(null); },
    exit() {
      const { s, k, v } = cur; if (Math.hypot(s.vx, s.vz) > 3 || s.air > 0.1) return false; v.leave(player.ch); scene.add(player.ch.root); cur = null; keys.clear(); Object.assign(touch, { gas: 0, hand: false, horn: false }); siren = false; engine.stop(); beam.intensity = 0; camera.near = 0.1; s.vx = s.vz = s.w = 0; api.lens(false);
      // Xuống xe bên phải (phía ghế lái), nếu vướng thì thử bên trái và phía sau
      const side = k.hull[0][1] + 0.8, tail = k.hull.at(-1), spots = [[-side, 0], [side, 0], [0, tail[0] - tail[1] - 0.8]].map(([a, b]) => [s.x + Math.cos(s.ry) * a + Math.sin(s.ry) * b, s.z - Math.sin(s.ry) * a + Math.cos(s.ry) * b]), ok = ([x, z]) => x > BOX.x0 + 1 && x < BOX.x1 - 1 && Math.abs(z) < BOX.z1 - 1 && !park.colliders.some((c) => x > c.x0 - 0.4 && x < c.x1 + 0.4 && z > c.z0 - 0.4 && z < c.z1 + 0.4) && !park.circles.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.4), [x, z] = spots.find(ok) ?? spots[2];
      player.teleport(x + PARK_X, z, s.ry); player.view(s.ry, 0.2, 6.5); return true;
    },
    camera() { view = (view + 1) % 3; first = true; return ['Góc nhìn phía sau', 'Góc nhìn trong xe', 'Góc nhìn từ trên'][view]; },
    lights() { lights = !lights; return lights; }, toggleSiren() { if (cur?.k.siren) siren = !siren; return siren; },
    lens(inside) { carMaterials(lite).glass.opacity = inside ? 0.1 : 0.5; },
    // Đưa xe về giữa đường đua gần nhất, hoặc về ô đỗ nếu đang ở bãi
    reset() { const { s, home } = cur, n = nearest(s.x, s.z), q = track.pts[n.i], p = n.d < 40 ? { x: q.x, z: q.z, ry: Math.atan2(q.tx, q.tz) } : { x: home.x, z: home.z, ry: 0 }; Object.assign(s, newState(p.x, p.z, p.ry)); s.y = height(p.x, p.z); first = true; lap = newLap(); },
    home() { cars.forEach((c) => { if (c !== cur) Object.assign(c.s, newState(c.home.x, c.home.z, 0)); }); },
    update(dt, t, paused) {
      const inp = cur && !paused ? input() : still; acc = Math.min(acc + dt, 0.1); let slip = 0;
      while (acc >= STEP) { acc -= STEP; for (const c of cars) { const act = c === cur; if (!act && Math.hypot(c.s.vx, c.s.vz) < 0.05 && !c.s.air && c.s.awake !== true) continue; stepVehicle(c.s, c.k, act ? inp : still, STEP, world); collideWorld(c.s, c.k, park.colliders, park.circles, BOX); c.s.awake = !act && (Math.hypot(c.s.vx, c.s.vz) > 0.05 || c.s.air > 0); } for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) collidePair(cars[i].s, cars[i].k, cars[j].s, cars[j].k); }
      for (const c of cars) { const act = c === cur; c.v.root.visible = act || Math.hypot(c.s.x + PARK_X - camera.position.x, c.s.z - camera.position.z) < (lite ? 110 : 240); const braking = act && ((inp.throttle < -0.1 && c.s.u > 0.5) || inp.hand); c.v.pose(c.s, { lights: act && lights, siren: act && siren, brake: braking, active: act }, t); }
      const cones = park.stepCones(dt, cars); if (cones && cur) on.cone(cones); cheer = Math.max(0, cheer - dt); park.update(dt, t, cheer > 0);
      if (cur) {
        const { s, k } = cur, sn = Math.sin(s.ry), cs = Math.cos(s.ry), speed = Math.hypot(s.vx, s.vz); slip = s.slip + (inp.hand && speed > 3 ? 2 : 0); player.pos.set(s.x + PARK_X, s.y, s.z); player.ry = s.ry;
        // Vết lốp, khói, bụi ở hai bánh sau
        const loose = s.surf !== 'road', wheels = k.two ? [0] : [1, -1]; wheels.forEach((a, j) => { const x = s.x - sn * k.base * 0.5 + cs * a * k.half, z = s.z - cs * k.base * 0.5 - sn * a * k.half; if (!s.air && slip > 2 && !loose) mark(j, x, z, k.two ? 0.15 : 0.24); else trail[j] = null; if (!s.air && ((slip > 2.6 && !loose) || (loose && speed > 5)) && Math.random() < dt * 26) puff(x, s.y + 0.35, z, s.surf, loose ? 0.4 : 0.34, s.vx * 0.15, s.vz * 0.15); });
        hitWait -= dt; if (s.hit > 2.5 && hitWait < 0) { hitWait = 0.5; on.hit(s.hit); } s.hit = 0;
        const n = nearest(s.x, s.z), e = stepLap(lap, n.i / N, n.d < ROAD + 2, dt); if (e) { if (e.lap) cheer = 6; on.lap(e, k); }
        engine.update({ rpm: s.rpm, load: Math.abs(inp.throttle), slip: loose ? 0 : slip, speed, horn: down('KeyH') || touch.horn, siren }, t);
        beam.intensity = lights ? 260 + night * 640 : 0; const nose = k.hull[0][0] + k.hull[0][1]; beam.position.set(s.x + sn * nose, s.y + 0.9, s.z + cs * nose); beam.target.position.set(s.x + sn * (nose + 14), s.y - 0.9 + Math.sin(s.pitch) * 14, s.z + cs * (nose + 14));
      }
      let live = false; puffs.forEach((p, i) => { if (p.t <= 0) return; live = true; p.t -= dt / p.max; pos[i * 3] += p.vx * dt; pos[i * 3 + 1] += p.vy * dt; pos[i * 3 + 2] += p.vz * dt; pc[i * 4 + 3] = Math.max(0, p.t) * p.a; }); if (live) pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
    },
    // Camera đuổi theo xe, kéo chuột để nhìn quanh
    follow(dt) {
      const { s, k, v } = cur, c = player.cam, d = c.yaw - lastYaw; lastYaw = c.yaw; const speed = Math.hypot(s.vx, s.vz); if (Math.abs(d) > 1e-5) { off += d; idle = 0; } else idle += dt; if (idle > 1.4 && speed > 2) off *= Math.exp(-dt * 3); off = Math.atan2(Math.sin(off), Math.cos(off));
      const inside = view === 1; api.lens(inside); player.ch.head.visible = !inside; camera.near = inside ? 0.04 : 0.1; const base = innerWidth < innerHeight ? 68 : 58, fov = inside ? base + 10 : base + clamp(speed / 60, 0, 1) * 13; camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); if (first) camera.fov = fov; camera.updateProjectionMatrix();
      if (inside) { v.root.updateMatrixWorld(true); eye.set(...k.eye); v.body.localToWorld(eye); camera.position.copy(eye); v.body.getWorldQuaternion(q); camera.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-(c.pitch - 0.2) * 0.7 - 0.09, Math.PI + clamp(off, -2.4, 2.4), 0, 'YXZ'))); first = false; return; }
      const back = s.u < -1.5 ? Math.PI : 0, vel = speed > 4 && !back ? Math.atan2(s.vx, s.vz) : s.ry, mix = Math.atan2(Math.sin(vel - s.ry), Math.cos(vel - s.ry)) * 0.45, a = s.ry + mix + off, top = view === 2, [D, H] = k.cam, dist = (top ? D * 1.5 + 8 : D) * (c.dist / 7), pitch = top ? 1.05 : clamp(c.pitch - 0.2 + Math.atan2(H * 0.75, D), 0.02, 1.2);
      look.set(s.x + PARK_X, s.y + H * 0.62, s.z); heading += (first ? a - heading : Math.atan2(Math.sin(a - heading), Math.cos(a - heading))) * (first ? 1 : 1 - Math.exp(-dt * 6)); reach += (dist - reach) * (first ? 1 : Math.min(1, dt * 5));
      tmp.set(-Math.sin(heading) * Math.cos(pitch), Math.sin(pitch), -Math.cos(heading) * Math.cos(pitch)).multiplyScalar(reach); tmp.multiplyScalar(clip(tmp)); camera.position.copy(look).add(tmp); const g = height(camera.position.x - PARK_X, camera.position.z) + 0.5; if (camera.position.y < g) camera.position.y = g; camera.lookAt(look); first = false;
    },
  };
  return api;
}
