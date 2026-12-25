import { h, icon, jpText, line, playBtn } from './dom.js';
import { words, vocabGroups, countries, jobs, intro } from '../data/lesson1.js';
import { npcs } from '../data/npcs.js';
import { places, SCHOOL_DOOR, LED_SPOT, PARK_GATE } from '../world/city.js';
import { HALF, RADIUS } from '../lib/loop.js';
import { shuffle, PASS } from '../lib/quiz.js';
import { store } from '../lib/store.js';
import { say, sfx, stop, hasDeviceVoice } from '../lib/audio.js';
import { TRACKS, LICENSE_URL } from '../data/music.js';
import { romaji } from '../lib/romaji.js';
import { drawParkMap } from './drivehud.js';

const fullName = (p) => p.name + (p.suffix ?? 'さん');
export function sheet(root, title, cls, kids, onClose) {
  const before = document.activeElement, d = h(`dialog.sheet.${cls}`, { 'aria-label': title, onclose: () => { d.remove(); stop(); before?.focus?.(); onClose?.(); }, onclick: (e) => { if (e.target === d) d.close(); } }, h('header', {}, h('h2', {}, title), h('button.iconbtn', { type: 'button', 'aria-label': 'Đóng', onclick: () => d.close() }, icon('x'))), h('div.sheet-body', {}, kids));
  root.append(d); d.showModal(); return d;
}
const introLines = (p) => { const c = countries.find((x) => x.id === p.country), j = jobs.find((x) => x.id === p.job); return [intro.hello, { jp: `わたしは ${p.name}です。`, vi: `Tôi là ${p.name}.` }, intro.from(c), intro.job(j), intro.bye]; };

export function startScreen(root, onStart) {
  const saved = store.get().profile;
  const name = h('input', { id: 'pname', maxLength: 16, value: saved?.name ?? '', placeholder: 'Ví dụ: Mai', autocomplete: 'off', required: true });
  const sel = (id, list, cur) => h('select', { id }, list.map((x) => h('option', { value: x.id, selected: x.id === cur }, `${x.jp} · ${x.vi.replace(/ \(.*\)/, '')}`)));
  const c = sel('pcountry', countries, saved?.country ?? 'betonamu'), j = sel('pjob', jobs, saved?.job ?? 'gakusei'); let look = saved?.look ?? 0;
  const swatches = h('div.looks', { role: 'radiogroup', 'aria-label': 'Trang phục' }, playerLooks.map((l, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(i === look), 'aria-label': l.label, title: l.label, style: { '--a': l.top, '--b': l.bottom, '--c': l.hair }, onclick: (e) => { look = i; [...swatches.children].forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget))); } })));
  const el = h('form.start', { onsubmit: (e) => { e.preventDefault(); const n = name.value.trim(); if (!n) return name.focus(); store.set({ profile: { name: n, country: c.value, job: j.value, look } }); el.remove(); onStart(); } },
    h('div.logo', {}, h('p', { lang: 'ja' }, 'とうきょう さんぽ'), h('h1', {}, 'Dạo phố học tiếng Nhật')), h('p.lead', {}, 'Làm quen với tám người, nhặt đèn lồng từ vựng, vào lớp học và vượt qua bài kiểm tra bài 1.'),
    h('div.fields', {}, h('label', { htmlFor: 'pname' }, 'Tên của bạn', name), h('label', { htmlFor: 'pcountry' }, 'Đến từ', c), h('label', { htmlFor: 'pjob' }, 'Nghề nghiệp', j), h('div.lab', {}, 'Trang phục', swatches)), h('button.primary', { type: 'submit' }, saved ? 'Đi tiếp' : 'Bắt đầu đi dạo'));
  root.append(el);
}
export const playerLooks = [
  { label: 'Áo xanh chàm, tóc ngắn', hair: '#2b1f1c', style: 'short', top: '#34508f', bottom: '#d9cfb8', skin: '#f1cba6', backpack: '#e2492f' },
  { label: 'Áo đỏ, tóc dài', hair: '#33211d', style: 'long', top: '#e2492f', bottom: '#28365f', skin: '#f3cfae', skirt: true, backpack: '#f0b63c' },
  { label: 'Áo xanh lá, tóc buộc', hair: '#1f1a1c', style: 'bun', top: '#3f8f5b', bottom: '#33303c', skin: '#d9a075', backpack: '#f2ede2' },
  { label: 'Áo vàng, tóc ngắn', hair: '#5a3a28', style: 'short', top: '#f0b63c', bottom: '#3a4a66', skin: '#b67a4e', backpack: '#34508f' },
];

export function createHud(root, api) {
  const place = h('div.station', { 'aria-live': 'polite' }), goal = h('button.goal', { type: 'button', onclick: () => notebook('goal') }), prompt = h('button.prompt', { type: 'button', hidden: true, onclick: () => api.interact() }), toast = h('div.toast', { role: 'status' }), map = h('canvas.map', { width: 264, height: 264, role: 'img', 'aria-label': 'Bản đồ nhỏ' });
  const stick = h('div.stick', { 'aria-hidden': 'true' }, h('i')), hud = h('div.hud', {}, place, h('div.tools', {}, h('button.iconbtn', { type: 'button', 'aria-label': 'Nghe nhạc trên nhaccuatui.com', title: 'Nghe nhạc trên nhaccuatui.com (N)', onclick: () => api.browser() }, icon('note')), h('button.iconbtn', { type: 'button', 'aria-label': 'Sổ tay', title: 'Sổ tay (B)', onclick: () => notebook() }, icon('book')), h('button.iconbtn', { type: 'button', 'aria-label': 'Đổi thời gian trong ngày', title: 'Đổi thời gian (T)', onclick: () => api.cycleTime() }, icon('sun')), h('button.iconbtn', { type: 'button', 'aria-label': 'Cài đặt', title: 'Cài đặt', onclick: settings }, icon('gear'))), goal, map, stick, prompt, toast);
  root.append(hud); let timer, curPlace, talking = null, curPrompt = '';
  const goText = h('span', {}, 'Khu lái xe'), go = h('button.travel', { type: 'button', title: 'Đi tới khu lái xe hoặc về thị trấn (G)', onclick: (e) => { e.currentTarget.blur(); api.travel(); } }, icon('car'), goText), goLabel = (t) => { if (goText.textContent !== t) goText.textContent = t; }; const cabText = h('span', {}, 'Gọi taxi'), cab = h('button.travel.cab', { type: 'button', title: 'Gọi taxi (X)', onclick: (e) => { e.currentTarget.blur(); api.taxi(); } }, icon('car'), cabText); hud.append(go, cab);
  const g = map.getContext('2d');
  const nextGoal = (s) => { if (s.met.length < npcs.length) return `Làm quen với mọi người: ${s.met.length}/${npcs.length}`; if ((s.best ?? 0) < PASS) return 'Vào trường học và làm bài kiểm tra'; if (s.found.length < words.length) return `Nhặt đèn lồng từ vựng: ${s.found.length}/${words.length}`; return 'Bạn đã hoàn thành bài 1'; };
  store.on((s) => { goal.replaceChildren(h('small', {}, 'Việc tiếp theo'), h('b', {}, nextGoal(s))); document.body.classList.toggle('no-romaji', !s.settings.romaji); document.body.classList.toggle('no-vi', !s.settings.vi); });
  const show = (kids, ms = 3600) => { toast.replaceChildren(...[kids].flat()); toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), ms); };

  function talk(p, done) {
    const box = h('section.talk', { 'aria-label': `Nói chuyện với ${p.vi}` }); root.append(box); hud.classList.add('quiet'); let i = 0, misses = 0;
    const end = (ok) => { if (!talking) return; talking = null; stop(); removeEventListener('keydown', key); box.remove(); hud.classList.remove('quiet'); done(ok, misses); };
    const head = () => h('header', {}, h('b', { lang: 'ja' }, fullName(p)), h('span', {}, p.point), h('button.iconbtn', { type: 'button', 'aria-label': 'Dừng nói chuyện', onclick: () => end(false) }, icon('x')));
    const key = (e) => { if (e.key === 'Escape') return end(false); if (document.querySelector('dialog')) return; const b = box.querySelectorAll('.option')[+e.key - 1]; if (b) b.click(); else if (/^(Enter| |e)$/i.test(e.key) && document.activeElement?.closest?.('.talk') == null) box.querySelector('.primary')?.click(); };
    addEventListener('keydown', key);
    const step = () => {
      const t = p.talk[i]; if (!t) return end(true);
      if (t.n) { box.replaceChildren(head(), line(t.n, p.voice), h('button.primary', { type: 'button', onclick: () => { i++; step(); } }, i === p.talk.length - 1 ? 'Kết thúc' : 'Tiếp')); say({ k: t.n.k, v: p.voice }); return; }
      const fb = h('div.feedback', { role: 'status' }), opts = shuffle(t.options).map((o, n) => h('button.option', { type: 'button', onclick: async (e) => {
        const b = e.currentTarget; if (b.disabled) return;
        if (!o.ok) { misses++; sfx('bad'); b.disabled = true; b.classList.add('wrong'); fb.className = 'feedback bad'; fb.textContent = o.why; return; }
        sfx('ok'); b.classList.add('right'); opts.forEach((x) => { x.disabled = true; }); fb.className = 'feedback ok'; fb.replaceChildren(h('span', {}, o.vi)); const at = i; await say({ k: o.k, v: 'f' }); setTimeout(() => { if (talking && i === at) { i++; step(); } }, 350);
      } }, h('span.num', {}, n + 1), h('span', {}, jpText(o.jp), h('span.romaji', {}, romaji(o.jp)))));
      box.replaceChildren(head(), h('p.ask', {}, t.ask), h('div.options', {}, opts), fb);
    };
    talking = { end }; step();
  }
  function notebook(tab = 'goal') {
    const s = store.get(), body = h('div');
    const tabs = { goal: ['Hành trình', () => [h('div.stats', {}, [['Người đã quen', `${s.met.length}/${npcs.length}`], ['Đèn lồng', `${s.found.length}/${words.length}`], ['Mẫu câu', `${s.grammar.length}/7`], ['Điểm thi', s.best ?? '–']].map(([a, b]) => h('div', {}, h('small', {}, a), h('b', {}, b)))), h('h3', {}, 'Lời tự giới thiệu của bạn'), h('div.meishi', {}, introLines(s.profile).map((x) => h('p', {}, jpText(x.jp), h('span.romaji', {}, romaji(x.jp)), h('span.vi', {}, x.vi))), h('button.ghost', { type: 'button', onclick: () => say(introLines(s.profile).filter((x) => x.k).map((x) => ({ k: x.k, v: 'f' }))) }, 'Nghe mẫu (phần tên bạn tự đọc)')), h('h3', {}, 'Khu lái xe'), h('p', {}, 'Chín loại xe để ngồi lên lái, đường đua, sân drift, dốc nhảy và khu địa hình.'), h('button.primary', { type: 'button', onclick: () => { document.querySelector('.notebook')?.close(); api.travel(); } }, api.area() === 'park' ? 'Về thị trấn' : 'Đến khu lái xe')]],
      cards: ['Danh thiếp', () => h('div.cards', {}, npcs.map((p) => (s.met.includes(p.id) ? h('div.meishi', {}, jpText(fullName(p), 'mid'), h('p', {}, `${p.country}じん`), h('p', {}, p.job), h('p.vi', {}, `${p.vi}, ${p.age} tuổi`)) : h('div.meishi.empty', {}, 'Chưa gặp'))))],
      words: ['Từ điển', () => vocabGroups.map((g) => [h('h3', {}, g.title), h('div.dict', {}, g.words.map((w) => (s.found.includes(w.id) || s.known.includes(w.id) ? line(w) : h('div.line.locked', {}, h('span', {}, '？'), h('span', {}, 'Chưa tìm thấy')))))])] };
    const nav = h('nav.tabs', { role: 'tablist' }, Object.entries(tabs).map(([k, [n]]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => open(k) }, n)));
    const open = (k) => { nav.childNodes.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k))); body.replaceChildren(...[tabs[k][1]()].flat(3)); }; open(tab); sheet(root, 'Sổ tay', 'notebook', [nav, body]);
  }
  function settings() {
    const s = store.get().settings, tog = (k, t, sub) => h('label.switch', {}, h('span', {}, t, sub ? h('small', {}, sub) : null), h('input', { type: 'checkbox', checked: k === 'mute' ? !s.mute : s[k], onchange: (e) => store.setting(k, k === 'mute' ? !e.target.checked : e.target.checked) }));
    const d = sheet(root, 'Cài đặt', 'settings', [tog('romaji', 'Hiện romaji'), tog('vi', 'Hiện nghĩa tiếng Việt trong hội thoại'), tog('music', 'Nhạc nền', 'Bật tắt nhanh bằng phím M'), h('label.switch', {}, h('span', {}, 'Âm lượng nhạc'), h('input.range', { type: 'range', min: 0, max: 1, step: 0.05, value: s.musicVolume, oninput: (e) => store.setting('musicVolume', +e.target.value) })), tog('mute', 'Âm thanh hiệu ứng'), tog('device', 'Ưu tiên giọng đọc của máy', hasDeviceVoice() ? 'Tắt để dùng giọng đi kèm' : 'Máy này chưa có giọng tiếng Nhật nên đang dùng giọng đi kèm'),
      h('h3', {}, 'Điều khiển'), h('p.keys', {}, 'Đi: W A S D hoặc phím mũi tên. Chạy: Shift. Nhảy: phím cách. Nói chuyện, vào cửa: E. Xoay góc nhìn: kéo chuột. Phóng to: cuộn. Nghe NhacCuaTui: phím N. Xem YouTube: chạm vào màn LED ở ngã tư lớn, hoặc đứng cạnh bục テレビ rồi nhấn E.'), h('p.keys', {}, 'Taxi: bấm nút Gọi taxi hoặc phím X, ra chỗ mũi tên vàng rồi nhấn E để lên. Trên xe: kéo để nhìn quanh, C đổi góc nhìn, E để xuống.'), h('p.keys', {}, 'Khu lái xe: qua cổng ドライブパーク cạnh ngã tư lớn hoặc nhấn G. Lái: W A S D hoặc phím mũi tên. Phanh tay: phím cách. Lên, xuống xe: E. Góc nhìn: C. Còi: H. Đèn: L. Còi hụ: F. Đặt lại xe: R.'), h('p.keys', {}, 'Trên điện thoại: cần gạt bên trái để đi, vuốt màn hình để xoay.'),
      h('details.credits', {}, h('summary', {}, 'Nguồn nhạc'), h('ul', {}, Object.values(TRACKS).map((t) => h('li', {}, h('a', { href: t.src, target: '_blank', rel: 'noopener' }, t.title), ' của ', t.link ? h('a', { href: t.link, target: '_blank', rel: 'noopener' }, t.by) : t.by, ', ', h('a', { href: LICENSE_URL[t.license], target: '_blank', rel: 'noopener' }, t.license)))), h('small', {}, 'Tải từ OpenGameArt, đã cắt khoảng lặng, cân độ to và nén lại. Giọng đọc: Open JTalk, giọng Mei (CC BY 3.0).')),
      h('button.ghost', { type: 'button', onclick: () => { d.close(); api.edit(); } }, 'Đổi tên và trang phục'), h('button.ghost.danger', { type: 'button', onclick: () => { if (confirm('Xóa toàn bộ tiến độ học?')) { store.reset(); location.reload(); } } }, 'Xóa tiến độ')]);
  }
  const song = h('div.song', { 'aria-hidden': 'true' }); hud.append(song); let songTimer;
  return {
    track(t) { song.textContent = `♪ ${t.title} · ${t.by}`; song.classList.add('on'); clearTimeout(songTimer); songTimer = setTimeout(() => song.classList.remove('on'), 5000); },
    hud, stick, talk, notebook, toast: show, isTalking: () => !!talking,
    word(w) { show([jpText(w.jp, 'mid'), h('span.romaji', {}, romaji(w.jp)), h('span', {}, w.vi)]); },
    met(p) { show([h('b', {}, `Đã nhận danh thiếp của ${p.vi}`), h('span', {}, `Mẫu câu: ${p.point}`)]); },
    prompt(t) { if (t === curPrompt) return; curPrompt = t; prompt.hidden = !t; if (t) prompt.replaceChildren(h('kbd', {}, 'E'), t); },
    place(p) { if (p === curPlace) return; curPlace = p; if (!p) { place.classList.remove('on'); return; } const n = places.indexOf(p), side = (d) => (n < 0 ? '' : places[(n + places.length + d) % places.length].jp); place.style.setProperty('--line', p.color); place.replaceChildren(h('b', { lang: 'ja' }, p.jp), h('span', {}, h('i', { lang: 'ja' }, side(-1)), h('em', {}, p.vi), h('i', { lang: 'ja' }, side(1)))); place.classList.add('on'); },
    taxi(left) { const t = left === null ? 'Gọi taxi' : left > 0 ? `Taxi còn ${Math.ceil(left / 10) * 10} m` : 'Taxi đang chờ'; if (cabText.textContent !== t) cabText.textContent = t; },
    drawPark(p, ry, cars) { goLabel('Về thị trấn'); cab.hidden = true; drawParkMap(g, 264, p, ry, cars); },
    drawMap(p, ry, lanterns, met, train, taxis) {
      goLabel('Khu lái xe'); cab.hidden = false;
      const S = 264, k = S / 150, X = (v) => S / 2 + v * k; g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.roundRect(0, 0, S, S, 28); g.clip(); g.fillStyle = '#efe8d8'; g.fillRect(0, 0, S, S); g.fillStyle = '#fff'; g.fillRect(X(-6), 0, 12 * k, S); g.fillRect(0, X(-6), S, 12 * k);
      g.strokeStyle = '#27376b'; g.lineWidth = 4; g.beginPath(); g.roundRect(X(-HALF), X(-HALF), HALF * 2 * k, HALF * 2 * k, RADIUS * k); g.stroke();
      for (const q of places) { g.fillStyle = q.color; g.globalAlpha = 0.24; g.beginPath(); g.arc(X(q.x), X(q.z), q.r * k * 0.7, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.strokeStyle = '#ee7f62'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); train.cars.forEach((c, i) => g[i ? 'lineTo' : 'moveTo'](X(c.position.x), X(c.position.z))); g.stroke();
      g.fillStyle = '#d99a1c'; for (const l of lanterns) { g.beginPath(); g.arc(X(l.x), X(l.z), 2.6, 0, 7); g.fill(); }
      for (const n of npcs) { g.fillStyle = met.includes(n.id) ? '#2c7a5b' : '#e2492f'; g.beginPath(); g.arc(X(n.pos[0]), X(n.pos[1]), 6, 0, 7); g.fill(); }
      g.fillStyle = '#1f2a4d'; g.beginPath(); g.roundRect(X(PARK_GATE.x) - 13, X(PARK_GATE.z) - 9, 26, 18, 4); g.fill(); g.fillStyle = '#ffd35c'; for (let i = 0; i < 8; i++) if ((i + (i >> 2)) % 2) g.fillRect(X(PARK_GATE.x) - 10 + (i % 4) * 5, X(PARK_GATE.z) - 5 + (i >> 2) * 5, 5, 5);
      g.fillStyle = '#1f2a4d'; g.font = '700 24px "Zen Maru Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('文', X(SCHOOL_DOOR.x), X(SCHOOL_DOOR.z) + 4); g.fillStyle = '#d13c23'; g.beginPath(); g.roundRect(X(LED_SPOT.x) - 11, X(LED_SPOT.z) - 26, 22, 16, 4); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X(LED_SPOT.x) - 3, X(LED_SPOT.z) - 23); g.lineTo(X(LED_SPOT.x) + 5, X(LED_SPOT.z) - 18); g.lineTo(X(LED_SPOT.x) - 3, X(LED_SPOT.z) - 13); g.fill();
      g.lineWidth = 2; g.strokeStyle = '#1f2a4d'; for (const c of taxis) { g.fillStyle = c.t.fare ? '#d13c23' : '#f3b72e'; g.beginPath(); g.roundRect(X(c.x) - 6, X(c.z) - 6, 12, 12, 3); g.fill(); g.stroke(); }
      g.translate(X(p.x), X(p.z)); g.rotate(-ry); g.fillStyle = '#1f2a4d'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 12); g.lineTo(8, -8); g.lineTo(0, -4); g.lineTo(-8, -8); g.closePath(); g.stroke(); g.fill(); g.restore();
    },
  };
}
