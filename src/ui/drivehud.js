import { h } from './dom.js';
import { track, BOX, PADDOCK, DRIFT, DIRT, RAMPS, lapText } from '../lib/track.js';
import { GATE, PARK_X } from '../world/park.js';
import { romaji } from '../lib/romaji.js';

// Bảng đồng hồ, giờ chạy và nút bấm khi ngồi trên xe
export function createDriveHud(root, api) {
  const speed = h('b.spd', {}, '0'), gear = h('span.gear', {}, 'N'), rpm = h('i'), name = h('div.dname'), lap = h('div.dlap', { 'aria-live': 'off' });
  const btn = (key, label, fn, cls = '') => h(`button.dbtn${cls}`, { type: 'button', title: `${label} (${key})`, onclick: (e) => { fn(); e.currentTarget.blur(); } }, h('kbd', {}, key), label);
  const hold = (key, label, f, cls = '') => h(`button.dbtn${cls}`, { type: 'button', title: `${label} (${key})`, onpointerdown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); api.touch()[f] = true; }, onpointerup: () => { api.touch()[f] = false; }, onpointercancel: () => { api.touch()[f] = false; }, oncontextmenu: (e) => e.preventDefault() }, h('kbd', {}, key), label);
  const siren = btn('F', 'Còi hụ', () => api.siren()), el = h('div.drive', { hidden: true }, name, h('div.dash', {}, h('div.dspeed', {}, speed, h('small', {}, 'km/h')), gear, h('div.rpm', { 'aria-hidden': 'true' }, rpm)), lap, h('div.dbtns', {}, btn('E', 'Xuống xe', () => api.exit(), '.out'), btn('C', 'Góc nhìn', () => api.camera()), hold('H', 'Còi', 'horn'), btn('L', 'Đèn', () => api.lights()), siren, btn('R', 'Đặt lại', () => api.reset()), hold('Space', 'Phanh tay', 'hand', '.hand')));
  root.append(el); let shown = '';
  return {
    show(k) { el.hidden = !k; document.body.classList.toggle('driving', !!k); if (!k) return; name.replaceChildren(h('b.jp', { lang: 'ja' }, k.jp), h('span.romaji', {}, romaji(k.jp)), h('span', {}, k.vi)); siren.hidden = !k.siren; },
    update(s, l, best) {
      const v = Math.round(Math.hypot(s.vx, s.vz) * 3.6), g = s.gear < 0 ? 'R' : v < 1 ? 'N' : String(s.gear); if (speed.textContent !== String(v)) speed.textContent = v; if (gear.textContent !== g) gear.textContent = g; rpm.style.transform = `scaleX(${Math.min(1, s.rpm).toFixed(3)})`; rpm.classList.toggle('hot', s.rpm > 0.9);
      const t = `${l.on ? lapText(l.time) : '–:––.––'}|${l.last ?? ''}|${best ?? ''}`; if (t !== shown) { shown = t; lap.replaceChildren(l.on ? h('span', {}, 'Vòng này ', h('b', {}, lapText(l.time))) : h('span', {}, 'Qua vạch xuất phát để tính giờ'), best ? h('span', {}, 'Tốt nhất ', h('b', {}, lapText(best))) : ''); }
    },
  };
}

// Khi làm khách đi taxi: chỉ có nút xin xuống và đổi góc nhìn
export function createRideHud(root, api) {
  const off = h('span', {}, 'Xuống xe'), el = h('div.drive', { hidden: true }, h('div.dlap.ridebar', {}, h('span', {}, h('b', { lang: 'ja' }, 'タクシー'), ' Bạn là khách, cứ ngồi ngắm phố. Kéo để nhìn quanh')), h('div.dbtns', {}, h('button.dbtn.out', { type: 'button', title: 'Xin xuống xe (E)', onclick: (e) => { e.currentTarget.blur(); api.off(); } }, h('kbd', {}, 'E'), off), h('button.dbtn', { type: 'button', title: 'Đổi góc nhìn (C)', onclick: (e) => { e.currentTarget.blur(); api.camera(); } }, h('kbd', {}, 'C'), 'Góc nhìn')));
  root.append(el); return { show(on) { el.hidden = !on; off.textContent = 'Xuống xe'; document.body.classList.toggle('riding', on); }, asked() { off.textContent = 'Sắp dừng…'; } };
}

// Bản đồ nhỏ của khu lái xe
let base;
export function drawParkMap(g, S, p, ry, cars) {
  const k = (S - 12) / (BOX.x1 - BOX.x0), X = (x) => S / 2 + x * k, Z = (z) => S / 2 + z * k;
  if (!base) { base = document.createElement('canvas'); base.width = base.height = S; const b = base.getContext('2d'), rect = (r, c) => { b.fillStyle = c; b.fillRect(X(r.x - r.w / 2), Z(r.z - r.d / 2), r.w * k, r.d * k); }; b.beginPath(); b.roundRect(0, 0, S, S, 28); b.clip(); b.fillStyle = '#dfe8cf'; b.fillRect(0, 0, S, S); rect(PADDOCK, '#b9bcc4'); rect(DRIFT, '#a9adb7'); rect(DIRT, '#d0b08a'); RAMPS.forEach((r) => rect({ ...r, w: r.dir % 2 ? r.l : r.w, d: r.dir % 2 ? r.w : r.l }, '#e8a52c')); for (const [w, c] of [[13, '#fff'], [9, '#4b4e56']]) { b.strokeStyle = c; b.lineWidth = w; b.lineJoin = 'round'; b.beginPath(); track.pts.forEach((q, i) => b[i ? 'lineTo' : 'moveTo'](X(q.x), Z(q.z))); b.closePath(); b.stroke(); } b.fillStyle = '#d13c23'; b.fillRect(X(0) - 2, Z(104) - 8, 4, 16); }
  g.clearRect(0, 0, S, S); g.drawImage(base, 0, 0); g.save(); g.fillStyle = '#d13c23'; g.beginPath(); g.arc(X(GATE.x), Z(GATE.z), 6, 0, 7); g.fill();
  for (const c of cars) { g.fillStyle = '#27376b'; g.beginPath(); g.arc(X(c.s.x), Z(c.s.z), 4, 0, 7); g.fill(); }
  g.translate(X(p.x - PARK_X), Z(p.z)); g.rotate(-ry); g.fillStyle = '#e2492f'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 12); g.lineTo(8, -8); g.lineTo(0, -4); g.lineTo(-8, -8); g.closePath(); g.stroke(); g.fill(); g.restore();
}
