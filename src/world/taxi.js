import * as THREE from 'three';
import { TAXI } from '../data/vehicles.js';
import { makeVehicle } from './vehicles.js';
import { makeCharacter } from './characters.js';
import { carMaterials } from './kit.js';
import { newState } from '../lib/drive.js';
import { LOOP, routeAt, newTaxi, stepTaxi, nearestStop, nextStop, ahead, brakeRoom } from '../lib/taxi.js';

const COUNT = 2, clamp = THREE.MathUtils.clamp;
export function createTaxis({ town, camera, player, city, walkers, lite, onArrive, onGone, onDrop }) {
  const driver = { hair: '#2a2a30', style: 'short', top: '#27376b', bottom: '#22252c', skin: '#efc9a3', tie: '#d13c23' };
  const taxis = Array.from({ length: COUNT }, (_, i) => {
    const v = makeVehicle(TAXI, lite), t = newTaxi((LOOP * i) / COUNT + 28), man = makeCharacter({ ...driver, glasses: i === 1 }), d = TAXI.driver, chair = new THREE.Group(); chair.position.set(d.x, d.y - 0.7 * d.scale, d.z); v.body.add(chair); chair.add(man.root); man.root.scale.setScalar(d.scale); man.sit(d);
    town.add(v.root); const c = { t, v, st: newState(0, 0, 0), x: 0, z: 0 }; return c;
  });
  const mark = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffd35c' })); mark.rotation.x = Math.PI; mark.visible = false; town.add(mark);
  let called = null, ride = null, asked = false, inside = true, off = 0, night = 0, first = true, lastYaw = 0, heading = 0; const eye = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const place = (c, dt) => { const { t, st } = c, a = routeAt(t.s + 1.4), b = routeAt(t.s - 1.4), ry = Math.atan2(a.x - b.x, a.z - b.z), turn = Math.atan2(Math.sin(a.ry - b.ry), Math.cos(a.ry - b.ry)), sway = Math.cos(ry) * t.side, was = st.u; c.x = st.x = (a.x + b.x) / 2 + sway; c.z = st.z = (a.z + b.z) / 2 - Math.sin(ry) * t.side; st.ry = ry; st.y = -0.03; st.u = t.v; st.spin += t.v * dt; st.steer += (turn * 0.95 - st.steer) * Math.min(1, dt * 6); if (dt) st.squat += (clamp((t.v - was) / dt, -6, 4) * 0.004 - st.squat) * Math.min(1, dt * 5); st.lean += (turn * t.v * 0.008 - st.lean) * Math.min(1, dt * 5); st.gear = 1; return c; };
  taxis.forEach((c) => place(c, 0));
  const curb = (s, out) => { const p = routeAt(s); return { x: p.x + Math.cos(p.ry) * out, z: p.z - Math.sin(p.ry) * out }; };
  const api = {
    taxis, get ride() { return ride; }, get called() { return called; }, get asked() { return asked; },
    setNight(n) { night = n; },
    // Gọi chiếc trống gần nhất đang đi tới; điểm đón là chỗ mép đường gần người chơi nhất
    call(p) {
      const s = nearestStop(p.x, p.z).s, c = taxis.filter((x) => !x.t.fare).map((x) => [ahead(x.t.s, s), x]).filter(([d, x]) => d > brakeRoom(x.t)).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!c) return null; api.cancel(); c.t.goal = s; c.t.wait = 0; called = c; const m = curb(s, 4.6); mark.position.set(m.x, 3, m.z); mark.visible = true; return ahead(c.t.s, s);
    },
    cancel() { if (called) { called.t.goal = null; called.t.wait = 0; } called = null; mark.visible = false; },
    left: () => (called ? (called.t.goal === null ? 0 : ahead(called.t.s, called.t.goal)) : null),
    near: (p) => taxis.find((c) => !c.t.fare && c.t.v < 0.6 && Math.hypot(c.x - p.x, c.z - p.z) < 4.4) ?? null,
    board(c) { api.cancel(); ride = c; asked = false; Object.assign(c.t, { fare: true, wait: 1.6, goal: null }); c.v.sit(player.ch); first = true; off = 0; lastYaw = player.cam.yaw; player.cam.pitch = 0.2; },
    ask() { if (!ride || asked) return; asked = true; const { t } = ride; if (t.wait > 0) { t.wait = 0; t.goal = t.s; } else t.goal = nextStop(t.s, brakeRoom(t) + 4); },
    camera() { inside = !inside; first = true; return inside ? 'Ngồi ghế sau' : 'Nhìn từ ngoài xe'; },
    update(dt, t, walking) {
      for (const c of taxis) {
        const blocks = [...city.cars.map((k) => ({ x: k.g.position.x, z: k.g.position.z, r: 1.9, pad: 5.6 })), ...taxis.filter((o) => o !== c).map((o) => ({ x: o.x, z: o.z, r: 1.9, pad: 5.8 })), ...walkers.map((w) => ({ x: w.x, z: w.z, r: 1.35, pad: 4 }))]; if (walking) blocks.push({ x: walking.x, z: walking.z, r: 1.4, pad: 4 });
        const stop = stepTaxi(c.t, dt, (a) => city.signal[a], blocks), old = c.t.wait > 0;
        if (stop && c === ride) { place(c, dt); api.drop(); } else if (stop) { c.t.wait = 30; mark.visible = false; onArrive(); }
        if (c === called && c.t.goal === null && old && c.t.wait - dt <= 0) { called = null; onGone(); }
        place(c, dt); c.v.pose(c.st, { lights: night > 0.4, brake: c.t.v < 0.3 || c.t.goal !== null || c.t.wait > 0, active: true }, t); c.v.vacant(!c.t.fare, night);
      }
      mark.position.y = 3 + Math.sin(t * 2.6) * 0.2; mark.rotation.y = t; if (ride) { player.pos.set(ride.x, 0, ride.z); player.ry = ride.st.ry; }
    },
    drop() { const c = ride, p = curb(c.t.s, 4.4); ride = null; asked = false; c.t.fare = false; c.t.wait = 4; c.v.leave(player.ch); town.parent.add(player.ch.root); carMaterials(lite).glass.opacity = 0.5; camera.near = 0.1; player.teleport(p.x, p.z, c.st.ry); player.view(c.st.ry, 0.2, 7); onDrop(); },
    follow(dt) {
      const { v, st } = ride, c = player.cam, d = c.yaw - lastYaw; lastYaw = c.yaw; off = Math.atan2(Math.sin(off + d), Math.cos(off + d)); if (first) off = 0; carMaterials(lite).glass.opacity = inside ? 0.07 : 0.5; player.ch.root.visible = true; player.ch.head.visible = !inside; camera.near = inside ? 0.04 : 0.1; camera.updateProjectionMatrix();
      if (inside) { v.root.updateMatrixWorld(true); camera.position.copy(v.body.localToWorld(eye.set(...TAXI.eye))); v.body.getWorldQuaternion(q); camera.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(e.set(-(c.pitch - 0.2) * 0.8 - 0.02, Math.PI + 0.95 + off, 0))); first = false; return; }
      heading += first ? st.ry - heading : Math.atan2(Math.sin(st.ry - heading), Math.cos(st.ry - heading)) * (1 - Math.exp(-dt * 2.5)); const a = heading + off, r = c.dist * 1.05, k = clamp(c.pitch + 0.08, 0.05, 1.2); camera.position.set(ride.x - Math.sin(a) * Math.cos(k) * r, 1.3 + Math.sin(k) * r, ride.z - Math.cos(a) * Math.cos(k) * r); camera.lookAt(ride.x, 1.3, ride.z); first = false;
    },
  };
  return api;
}
