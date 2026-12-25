import * as THREE from 'three';
import '@fontsource/zen-maru-gothic/500.css'; import '@fontsource/zen-maru-gothic/700.css';
import '@fontsource/be-vietnam-pro/400.css'; import '@fontsource/be-vietnam-pro/500.css'; import '@fontsource/be-vietnam-pro/700.css';
import './style.css';
import { createLed } from './world/led.js';
import { createBrowser } from './ui/browser.js';
import { watchPanel } from './ui/watch.js';
import { buildCity, places, SCHOOL_DOOR, LED_SPOT, PARK_GATE } from './world/city.js';
import { buildSky, TIMES } from './world/sky.js';
import { buildClassroom } from './world/classroom.js';
import { makeCharacter, nameTag } from './world/characters.js';
import { CAFES } from './world/cafes.js';
import { petals, wordLantern, fireworks } from './world/effects.js';
import { createPlayer } from './world/player.js';
import { createHud, startScreen, playerLooks } from './ui/hud.js';
import { openClass } from './ui/lesson.js';
import { npcs } from './data/npcs.js';
import { words, vocabGroups, grammar, ages, fills, orders, listenings } from './data/lesson1.js';
import { store } from './lib/store.js';
import { createMusic } from './lib/music.js';
import { moodFor } from './data/music.js';
import { say, sfx, hasDeviceVoice } from './lib/audio.js';
import { createDriving } from './world/driving.js';
import { createTaxis } from './world/taxi.js';
import { createDriveHud, createRideHud } from './ui/drivehud.js';
import { PARK_X, HOME, GATE } from './world/park.js';
import { VEHICLES } from './data/vehicles.js';
import { lapText } from './lib/track.js';
const PARK_PLACE = { id: 'park', jp: 'ドライブパーク', vi: 'Khu lái xe', color: '#d13c23' };

const ui = document.getElementById('ui'), canvas = document.getElementById('view'), fade = document.getElementById('fade');
const lite = matchMedia('(pointer: coarse)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function boot() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' }); } catch { ui.textContent = 'Trình duyệt này không hỗ trợ WebGL nên không mở được thị trấn 3D. Hãy thử Chrome, Edge, Safari hoặc Firefox bản mới.'; ui.className = 'fatal'; return; }
  // Nạp đúng các ký tự dùng trên biển hiệu trước khi vẽ canvas
  const chars = [...new Set(JSON.stringify([npcs, vocabGroups, grammar, ages, fills, orders, listenings, places]) + 'ほしぞらでんきコンビニラーメンすしおちゃおいしいさかなあまいカラオケきっさてんきっぷえききょうしつだい１かけっかもんだいきいてくださいごうかく！もういちどがんばってテレビ' + JSON.stringify([CAFES, VEHICLES]) + 'タクシーくうしゃじっしゃドライブパークまちへスタートスピードさんぽけいさつしょうぼうバスのうえんたまちやまはたけかぜがっこう・えき' + 'メニュー0123456789えんあいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもれんしゅうテストぶんぽうことば文')].join('');
  await Promise.race([Promise.allSettled([500, 700].flatMap((w) => [document.fonts.load(`${w} 40px "Zen Maru Gothic"`, chars), document.fonts.load(`${w} 40px "Be Vietnam Pro"`, 'Đạt điểm')])), new Promise((r) => setTimeout(r, 6000))]);

  let drive = null, cabs = null, night = 0, area = 'town';
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  let ratio = Math.min(devicePixelRatio, lite ? 1.6 : 2);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.1, 700), town = new THREE.Group(), city = buildCity(town, lite), sky = buildSky(scene, { setNight(n) { night = n; city.setNight(n); drive?.setNight(n); cabs?.setNight(n); } }, lite, renderer), room = buildClassroom(), fx = fireworks(scene), drift = calm ? null : petals(scene, lite ? 90 : 220);
  scene.add(town); const setTime = (id) => { store.setting('time', id); sky.set(id); }; sky.set(store.get().settings.time);
  const player = createPlayer(scene, camera, canvas, city.colliders, playerLooks[store.get().profile?.look ?? 0]);

  const people = npcs.map((p) => { const c = makeCharacter(p.look), tag = nameTag(p.name + (p.suffix ?? 'さん')); c.root.position.set(p.pos[0], 0, p.pos[1]); c.root.rotation.y = p.pos[2]; tag.sprite.position.set(p.pos[0], (p.look.scale ?? 1) * 2 + 0.35, p.pos[1]); town.add(c.root, tag.sprite); if (store.get().met.includes(p.id)) tag.done(); return { p, c, tag, x: p.pos[0], z: p.pos[1], r: 0.38, home: p.pos[2] }; });
  // Người qua đường đi trên vỉa hè
  const walkers = Array.from({ length: lite ? 5 : 10 }, (_, i) => { const n = npcs[(i * 3) % npcs.length].look, c = makeCharacter({ ...n, scale: 1, skirt: i % 3 === 0, style: ['short', 'long', 'bob', 'bun'][i % 4], coat: false, top: ['#8a96a8', '#c9826b', '#6d8f7b', '#b9a36c', '#76699a'][i % 5], bottom: '#3b3f4c' }); town.add(c.root); return { c, axis: i % 2, side: i % 4 < 2 ? 9.6 : -9.6, p: i * 13 - 60, d: i % 3 ? 1 : -1, v: 1.3 + (i % 3) * 0.25, x: 0, z: 0, r: 0.35 }; });

  // Taxi đi vòng quanh phố, người chơi làm khách
  cabs = createTaxis({ town, camera, player, city, walkers, lite, onArrive: () => { sfx('ok'); if (mode === 'town') hud.toast(['Taxi đã tới. Lại gần rồi ', lite ? 'chạm nút để lên xe' : 'nhấn E để lên xe'], 4000); }, onGone: () => { if (mode === 'town') hud.toast(['Taxi chờ lâu quá nên đã đi rồi'], 2500); }, onDrop: () => { mode = 'town'; rideHud.show(false); player.enable(true); resize(); sfx('ok'); hud.toast(['Đã xuống xe. ', Object.assign(document.createElement('b'), { textContent: 'ありがとうございました。', lang: 'ja' })], 3000); } }); cabs.setNight(night); city.taxis.push(...cabs.taxis);

  // Mỗi từ là một chiếc đèn lồng đặt ở chỗ trống trong thị trấn
  const free = (x, z) => !city.colliders.some((c) => x > c.x0 - 1.1 && x < c.x1 + 1.1 && z > c.z0 - 1.1 && z < c.z1 + 1.1) && !npcs.some((n) => Math.hypot(n.pos[0] - x, n.pos[1] - z) < 2.4) && !(Math.abs(x) < 6.8 || Math.abs(z) < 6.8) && Math.hypot(x - SCHOOL_DOOR.x, z - SCHOOL_DOOR.z) > 4 && Math.hypot(x - PARK_GATE.x, z - PARK_GATE.z) > 3;
  const spots = []; let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  for (let gap = 9; spots.length < words.length; gap *= 0.985) { const q = places[spots.length % (places.length - 1)], a = rnd() * 6.28, d = Math.sqrt(rnd()) * (q.r + 6), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (Math.abs(x) < 64 && z > -57 && z < 66 && free(x, z) && spots.every((s) => Math.hypot(s.x - x, s.z - z) > gap)) spots.push({ x, z }); }
  let lanterns = words.map((w, i) => ({ w, ...spots[(i * 17) % words.length] })).filter((l) => !store.get().found.includes(l.w.id));
  lanterns.forEach((l) => { l.g = wordLantern(l.w); l.g.position.set(l.x, 1.4, l.z); town.add(l.g); });
  const doorMark = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 4), new THREE.MeshBasicMaterial({ color: '#e2492f' })); doorMark.rotation.x = Math.PI; town.add(doorMark); const gateMark = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.3, 4), new THREE.MeshBasicMaterial({ color: '#f0b63c' })); gateMark.rotation.x = Math.PI; town.add(gateMark);

  let panel = null; const eye = new THREE.Vector3(), look = new THREE.Vector3();
  const led = createLed(city.led, {
    onTitle: (v, title) => { const vs = store.get().videos, i = vs.findIndex((x) => x.id === v.id && x.list === v.list); if (i < 0 || vs[i].title === title) return; store.set({ videos: vs.map((x, n) => (n === i ? { ...x, title } : x)) }); panel?.refresh(); panel?.status(`Đang phát: ${title}`); },
    onError: (t) => (panel ? panel.status(t) : hud.toast([t])),
  });
  const music = createMusic((t) => { if (mode === 'town') hud.track(t); }); let zone = null;
  // Tắt nhạc khi làm bài nghe, làm bài thi hoặc khi nghe thấy video trên màn LED
  // Đang mở cửa sổ nghe nhạc thì nhường tiếng hoàn toàn
  const browser = createBrowser(document.body, { onChange: () => { if (browser.open && !browser.mini) player.stop(); } });
  const musicScale = () => (browser.open ? 0 : mode === 'class' ? (document.querySelector('.listen') || document.body.classList.contains('exam') ? 0 : 0.45) : mode === 'watch' || (led.on && Math.hypot(player.pos.x - led.center.x, player.pos.z - led.center.z) < 50) ? 0 : mode === 'talk' ? 0.4 : mode === 'drive' ? 0.6 : 1);
  document.addEventListener('visibilitychange', () => { if (document.hidden) music.hush(); });
  let mode = 'start', near = null, lesson = null, focus = null;
  const swap = (fn) => { fade.classList.add('on'); setTimeout(() => { fn(); fade.classList.remove('on'); }, calm ? 0 : 320); };
  const enterClass = () => { if (mode !== 'town') return; cabs.cancel(); browser.minimize(true); mode = 'busy'; led.pause(); player.enable(false); hud.prompt(''); swap(() => { hud.hud.hidden = true; mode = 'class'; lesson = openClass(ui, { board: room.board, onExit: exitClass, onPass: () => { setTime('night'); player.view(0.25, -0.06, 7); setTimeout(() => { fx.start(26); sfx('win'); hud.toast([Object.assign(document.createElement('b'), { textContent: 'おめでとう！ Chúc mừng bạn đã đạt bài 1' })], 7000); }, 900); } }); resize(); }); };
  const exitClass = () => { lesson?.close(); lesson = null; mode = 'town'; led.resume(); hud.hud.hidden = false; player.enable(true); player.teleport(SCHOOL_DOOR.x, SCHOOL_DOOR.z + 5, 0); player.view(Math.PI * 0.86, 0.1, 9); resize(); };
  const watch = () => { if (mode !== 'town') return; browser.minimize(true); mode = 'watch'; player.enable(false); hud.prompt(''); hud.hud.hidden = true; if (drift) drift.mesh.visible = false; canvas.style.pointerEvents = 'none'; panel = watchPanel(ui, led, unwatch); };
  const unwatch = () => { if (mode !== 'watch') return; panel.close(); panel = null; mode = 'town'; hud.hud.hidden = false; if (drift) drift.mesh.visible = true; canvas.style.pointerEvents = ''; document.activeElement?.blur(); window.focus(); player.enable(true); };
  // Đưa camera ra trước màn LED, chừa chỗ cho bảng điều khiển phía dưới
  const watchCamera = (dt) => {
    const free = Math.max(0.3, 1 - (panel.bar.offsetHeight + 28) / innerHeight), k = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2, view = Math.max((led.H * 1.06) / free, (led.W * 1.04) / camera.aspect), a = calm ? 1 : 1 - Math.exp(-dt * 5);
    eye.set(led.center.x, led.center.y - (view * (1 - free)) / 2, led.center.z + view / k); look.set(eye.x, eye.y, led.center.z); camera.position.lerp(eye, a); const q = camera.quaternion.clone(); camera.up.set(0, 1, 0); camera.lookAt(camera.position.x, camera.position.y, led.center.z); camera.quaternion.slerp(q, 1 - a);
  };
  const ray = new THREE.Raycaster(); let tap = null;
  canvas.addEventListener('pointerdown', (e) => { tap = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => { if (mode !== 'town' || area !== 'town' || !tap || Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 8) return; ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera); if (ray.intersectObject(city.led).length) watch(); });
  const rideHud = createRideHud(ui, { off: () => leaveTaxi(), camera: () => hud.toast([cabs.camera()], 1200) });
  const callTaxi = () => { if (mode !== 'town' || area !== 'town') return; if (cabs.called) { cabs.cancel(); hud.toast(['Đã hủy gọi taxi'], 1500); return; } const d = cabs.call(player.pos); hud.toast(d === null ? ['Chưa có taxi trống, thử lại sau ít giây'] : ['Taxi đang tới. Hãy ra chỗ mũi tên vàng ở mép đường'], 4500); };
  const takeTaxi = (c) => { mode = 'taxi'; near = null; player.enable(false); player.joy.x = player.joy.y = 0; hud.prompt(''); cabs.board(c); rideHud.show(true); sfx('pick'); hud.toast([lite ? 'Vuốt để nhìn quanh' : 'Kéo chuột để nhìn quanh, C đổi góc nhìn'], 4000); };
  const leaveTaxi = () => { if (mode !== 'taxi' || cabs.asked) return; cabs.ask(); rideHud.asked(); hud.toast(['Taxi sẽ dừng ở chỗ an toàn phía trước'], 2500); };
  // Khu lái xe: chỉ dựng khi vào lần đầu
  const dhud = createDriveHud(ui, { exit: () => leaveCar(), camera: () => hud.toast([drive.camera()], 1200), lights: () => drive.lights(), siren: () => drive.toggleSiren(), reset: () => drive.reset(), touch: () => drive?.touch ?? {} });
  const travel = () => {
    if (mode !== 'town') return; cabs.cancel(); const to = area === 'town' ? 'park' : 'town'; browser.minimize(true); mode = 'busy'; player.enable(false); hud.prompt(''); near = null; if (to === 'park') { led.pause(); if (!drive) hud.toast(['Đang mở khu lái xe…'], 2500); }
    swap(() => {
      if (to === 'park' && !drive) { drive = createDriving({ scene, camera, player, lite, mount: city.mount, on: { cone: () => sfx('step'), hit: (v) => { if (v > 5) sfx('bad'); }, lap: onLap } }); drive.setNight(night); }
      area = to; town.visible = to === 'town'; drive.park.root.visible = to === 'park'; if (drift) drift.mesh.visible = true;
      if (to === 'park') { player.setWorld(drive.park.walk); player.teleport(HOME.x + PARK_X, HOME.z, Math.PI); player.view(Math.PI, 0.16, 7); hud.toast(['Đi tới một chiếc xe rồi ', lite ? 'chạm nút để ngồi lên' : 'nhấn E để ngồi lên'], 5200); }
      else { player.setWorld(null); player.teleport(PARK_GATE.x, PARK_GATE.z + 3, 0); player.view(Math.PI * 0.9, 0.2, 7); led.resume(); }
      zone = null; hud.place(null); mode = 'town'; player.enable(true);
    });
  };
  const onLap = (e, k) => {
    if (e.start) return hud.toast(['Bắt đầu tính giờ'], 1500); if (!e.lap) return; const laps = store.get().laps, best = laps[k.id];
    if (!best || e.lap < best) { store.set({ laps: { ...laps, [k.id]: e.lap } }); sfx('win'); hud.toast([Object.assign(document.createElement('b'), { textContent: `Kỷ lục mới của ${k.vi.toLowerCase()}: ${lapText(e.lap)}` })], 5000); } else { sfx('ok'); hud.toast([`Vòng vừa rồi: ${lapText(e.lap)}`], 3500); }
  };
  const takeCar = (c) => { mode = 'drive'; near = null; player.enable(false); player.joy.x = player.joy.y = 0; hud.prompt(''); drive.enter(c); dhud.show(c.k); sfx('pick'); if (hasDeviceVoice()) say({ k: c.k.jp, v: 'f' }); hud.toast(lite ? ['Gạt cần lên để chạy, xuống để phanh hoặc lùi'] : ['W A S D để lái, phím cách để phanh tay'], 4000); };
  const leaveCar = () => { if (mode !== 'drive') return; if (!drive.exit()) return hud.toast(['Dừng xe lại rồi mới xuống được'], 1800); mode = 'town'; dhud.show(null); player.enable(true); resize(); };
  const interact = () => {
    if (mode !== 'town' || !near) return; if (near === 'gate') return travel(); if (near.t && near.v) return takeTaxi(near); if (near.k && near.v) return takeCar(near); if (near === 'led') return watch(); if (near === 'door') return enterClass();
    const n = near; mode = 'talk'; player.enable(false); hud.prompt(''); player.face(n); focus = n;
    hud.talk(n.p, (ok) => { mode = 'town'; focus = null; player.enable(true); if (ok && store.add('met', n.p.id)) { n.tag.done(); sfx('pick'); hud.met(n.p); } });
  };
  const edit = () => { cabs.cancel(); if (mode === 'drive' || mode === 'taxi') { hud.toast(['Hãy xuống xe trước'], 1800); return; } if (area === 'park') { area = 'town'; town.visible = true; drive.park.root.visible = false; player.setWorld(null); player.teleport(PARK_GATE.x, PARK_GATE.z + 3, 0); led.resume(); } mode = 'start'; player.enable(false); hud.hud.hidden = true; startScreen(ui, begin); };
  const cycleTime = () => { const i = TIMES.findIndex((x) => x.id === store.get().settings.time), n = TIMES[(i + 1) % TIMES.length]; setTime(n.id); hud.toast([n.vi], 1200); };
  const hud = createHud(ui, { browser: () => browser.toggle(), interact, cycleTime, edit, travel, taxi: callTaxi, area: () => area }); hud.hud.hidden = true;
  const begin = () => { player.setLook(playerLooks[store.get().profile.look]); mode = 'town'; hud.hud.hidden = false; player.enable(true); player.view(Math.PI + 0.75, 0.2, 7); say({ k: 'はじめまして。', v: 'f' }); hud.toast(['Đi tới người có thẻ tên trắng rồi ', lite ? 'chạm nút để nói chuyện' : 'nhấn E để nói chuyện'], 5200); };
  addEventListener('keydown', (e) => { if (mode !== 'taxi' || e.repeat || document.querySelector('dialog') || e.target.closest?.('input, select') || e.ctrlKey || e.metaKey) return; const f = { KeyE: leaveTaxi, KeyC: () => hud.toast([cabs.camera()], 1200), KeyT: cycleTime, KeyN: () => browser.toggle(), KeyM: () => store.setting('music', !store.get().settings.music) }[e.code]; if (f) { e.preventDefault(); f(); } });
  addEventListener('keydown', (e) => { if (mode !== 'drive' || e.repeat || document.querySelector('dialog') || e.target.closest?.('input, select') || e.ctrlKey || e.metaKey) return; const f = { KeyE: leaveCar, KeyC: () => hud.toast([drive.camera()], 1200), KeyL: () => drive.lights(), KeyF: () => drive.toggleSiren(), KeyR: () => drive.reset(), KeyT: cycleTime, KeyN: () => browser.toggle(), KeyM: () => store.setting('music', !store.get().settings.music) }[e.code]; if (f) { e.preventDefault(); f(); } });
  addEventListener('keydown', (e) => { if (mode !== 'town' || e.repeat || document.querySelector('dialog') || e.target.closest?.('input, select') || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyE') { e.preventDefault(); interact(); } if (e.code === 'KeyG') travel(); if (e.code === 'KeyX') callTaxi(); if (e.code === 'KeyB') hud.notebook(); if (e.code === 'KeyT') cycleTime(); if (e.code === 'KeyN') browser.toggle(); if (e.code === 'KeyM') { const v = !store.get().settings.music; store.setting('music', v); hud.toast([v ? 'Đã bật nhạc' : 'Đã tắt nhạc'], 1200); } });

  // Cần gạt cảm ứng
  const knob = hud.stick.firstChild; let sid = null;
  const joy = (e) => { const r = hud.stick.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } player.joy.x = x; player.joy.y = y; knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`; };
  hud.stick.addEventListener('pointerdown', (e) => { if (mode !== 'town' && mode !== 'drive') return; sid = e.pointerId; hud.stick.setPointerCapture(sid); joy(e); }); hud.stick.addEventListener('pointermove', (e) => { if (e.pointerId === sid && (mode === 'town' || mode === 'drive')) joy(e); });
  for (const t of ['pointerup', 'pointercancel']) hud.stick.addEventListener(t, () => { sid = null; player.joy.x = player.joy.y = 0; knob.style.transform = ''; });

  function resize() {
    const W = innerWidth, H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); led.resize(W, H); camera.aspect = W / H; camera.fov = W < H ? 68 : 58; camera.updateProjectionMatrix();
    if (lesson) { const r = lesson.panel.getBoundingClientRect(), side = r.width < W * 0.8; room.layout(W, H, side ? r.width : 0, side ? 0 : r.height); }
  }
  addEventListener('resize', resize); resize();

  const ahead = new THREE.Vector3(); let last = performance.now(), T = 0, slow = 0, tick = 0;
  renderer.setAnimationLoop((now) => {
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; T += dt;
    // Máy yếu: tự giảm độ phân giải
    if (!document.hidden && raw < 0.5) { slow = raw > 0.028 ? slow + 1 : Math.max(0, slow - 1); if (slow > 90 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); slow = 0; resize(); } }
    if (mode !== 'start') music.update(Math.min(0.5, raw), moodFor({ mode, place: zone, time: store.get().settings.time }), musicScale());
    if (mode === 'class') { room.update(dt, T); renderer.render(room.scene, room.camera); return; }
    if (mode === 'start') { const a = T * 0.05 + 2.2; camera.position.set(Math.sin(a) * 62, 64, Math.cos(a) * 62); camera.lookAt(0, 4, 0); sky.update(new THREE.Vector3(), dt); } else if (mode === 'watch') { watchCamera(dt); sky.update(player.pos, dt); } else if (mode === 'drive') { drive.update(dt, T, !!document.querySelector('dialog')); drive.follow(dt); sky.update(player.pos, dt); } else if (mode === 'taxi') sky.update(player.pos, dt); else { player.update(dt, T, area === 'park' ? [...drive.park.walk.circles, ...drive.circles()] : [...people, ...walkers], focus); if (area === 'park') drive.update(dt, T); sky.update(player.pos, dt); }
    const p = player.pos;
    if (area === 'park') {
      drift?.(dt, T, p); if (mode === 'drive') dhud.update(drive.current.s, drive.lap, store.get().laps[drive.current.k.id]);
      if (mode === 'town') { near = drive.near(p) ?? (Math.hypot(p.x - PARK_X - GATE.x, p.z - GATE.z) < 2.4 ? 'gate' : null); hud.prompt(near === 'gate' ? 'Về thị trấn' : near ? `Ngồi lên ${near.k.vi.toLowerCase()}` : ''); }
      if (tick++ % 6 === 0) { hud.drawPark(p, player.ry, drive.cars); hud.place(mode === 'town' ? PARK_PLACE : null); zone = 'park'; }
      renderer.render(scene, camera); return;
    }
    city.update(dt, T, mode === 'start' || mode === 'taxi' ? null : p); cabs.update(dt, T, mode === 'start' || mode === 'taxi' ? null : p); if (mode === 'taxi') cabs.follow(dt);
    people.forEach((n) => { n.c.animate(dt, 0, T); const d = Math.hypot(p.x - n.x, p.z - n.z), want = d < 5 ? Math.atan2(p.x - n.x, p.z - n.z) : n.home, r = n.c.root.rotation; r.y += Math.atan2(Math.sin(want - r.y), Math.cos(want - r.y)) * Math.min(1, dt * 5); });
    walkers.forEach((w) => { const block = Math.hypot(w.x - p.x, w.z - p.z) < 1.4 && mode !== 'start'; if (!block) w.p += w.v * w.d * dt; if (Math.abs(w.p) > 72) w.p = -72 * w.d; w.x = w.axis ? w.side : w.p; w.z = w.axis ? w.p : w.side; w.c.root.position.set(w.x, 0, w.z); w.c.root.rotation.y = w.axis ? (w.d > 0 ? 0 : Math.PI) : (w.d * Math.PI) / 2; w.c.animate(dt, block ? 0 : w.v * 1.4, T); });
    lanterns = lanterns.filter((l) => { l.g.position.y = 1.4 + Math.sin(T * 1.8 + l.x) * 0.12; l.g.rotation.y = Math.atan2(camera.position.x - l.x, camera.position.z - l.z) - Math.PI / 2 + Math.sin(T * 1.2 + l.z) * 0.22; if (mode !== 'town' || Math.hypot(l.x - p.x, l.z - p.z) > 1.15) return true; town.remove(l.g); l.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); store.add('found', l.w.id); sfx('pick'); hud.word(l.w); say({ k: l.w.say ?? l.w.k, v: 'f' }); return false; });
    doorMark.position.set(SCHOOL_DOOR.x, 3 + Math.sin(T * 2.4) * 0.2, SCHOOL_DOOR.z + 1.2); doorMark.rotation.y = T; gateMark.position.set(PARK_GATE.x, 5.9 + Math.sin(T * 2.4) * 0.25, PARK_GATE.z); gateMark.rotation.y = T;
    drift?.(dt, T, mode === 'start' ? { x: 0, z: 0 } : p); fx.update(dt, p, camera.getWorldDirection(ahead).setY(0).normalize());
    if (mode === 'town' || mode === 'taxi') {
      if (mode === 'town') near = Math.hypot(p.x - SCHOOL_DOOR.x, p.z - SCHOOL_DOOR.z) < 3.4 ? 'door' : Math.hypot(p.x - PARK_GATE.x, p.z - PARK_GATE.z) < 2 ? 'gate' : people.map((n) => [Math.hypot(p.x - n.x, p.z - n.z), n]).filter(([d]) => d < 2.6).sort((a, b) => a[0] - b[0])[0]?.[1] ?? cabs.near(p) ?? (Math.hypot(p.x - LED_SPOT.x, p.z - LED_SPOT.z) < 2.8 ? 'led' : null);
      if (mode === 'town') hud.prompt(near === 'door' ? 'Vào lớp học' : near === 'gate' ? 'Đến khu lái xe' : near === 'led' ? 'Xem YouTube trên màn LED' : near?.t ? 'Lên xe taxi' : near ? `Nói chuyện với ${near.p.vi}` : '');
      if (tick++ % 6 === 0) { hud.drawMap(p, player.ry, lanterns, store.get().met, city.train, cabs.taxis); hud.taxi(cabs.left()); const at = places.map((q) => [Math.hypot(p.x - q.x, p.z - q.z) / q.r, q]).filter(([d]) => d < 1).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null; hud.place(at); zone = at?.id ?? null; }
    }
    // Càng xa màn hình tiếng càng nhỏ; đang nói chuyện thì hạ tiếng xuống
    if (led.on) { const d = Math.hypot(p.x - led.center.x, p.z - led.center.z); led.volume(mode === 'watch' ? 100 : Math.max(0, 1 - d / 60) ** 1.5 * 80 * (mode === 'talk' ? 0.15 : 1)); }
    renderer.render(scene, camera); led.render(camera);
  });
  startScreen(ui, begin); room.redraw(); document.body.classList.add('ready');
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) window.__game = { cabs, T: () => T, get drive() { return drive; }, travel, takeCar, camera, renderer, music, browser, led, player, setTime, enterClass, fx, info: () => renderer.info.render, get lanterns() { return lanterns; }, get mode() { return mode; }, spots, city };
}
boot();
