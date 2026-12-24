import { h, icon } from './dom.js';
import { store } from '../lib/store.js';
import { parseYouTube } from '../lib/youtube.js';

const searches = ['tiếng Nhật N5 bài 1', 'luyện nghe tiếng Nhật N5', 'Tokyo walk 4K'];
export function watchPanel(root, led, onExit) {
  const status = h('p.watch-status', { role: 'status' }), recent = h('div.chips');
  const input = h('input', { id: 'yt', type: 'text', inputMode: 'url', placeholder: 'https://www.youtube.com/watch?v=…', autocomplete: 'off', spellcheck: false });
  const off = h('button.ghost', { type: 'button', onclick: () => { led.off(); off.hidden = true; status.textContent = 'Đã tắt màn hình.'; } }, 'Tắt màn hình');
  const play = (v, title) => { store.set({ videos: [{ ...v, title: title ?? '' }, ...store.get().videos.filter((x) => x.id !== v.id || x.list !== v.list)].slice(0, 6) }); led.play(v); off.hidden = false; status.textContent = 'Đang mở video. Nếu video chưa chạy, hãy bấm nút phát trên màn hình.'; draw(); };
  const draw = () => recent.replaceChildren(...store.get().videos.map((v) => h('button.chip', { type: 'button', title: v.title || v.id || v.list, onclick: () => play({ id: v.id, list: v.list, start: v.start }, v.title) }, v.title || (v.id ?? 'Danh sách phát'))));
  const bar = h('section.watch', { 'aria-label': 'Điều khiển màn LED' },
    h('form', { onsubmit: (e) => { e.preventDefault(); const v = parseYouTube(input.value); if (!v) { status.textContent = 'Đây chưa phải link YouTube hợp lệ. Hãy dán link video, Shorts hoặc danh sách phát.'; return input.focus(); } play(v); input.value = ''; input.blur(); } },
      h('label', { htmlFor: 'yt' }, 'Dán link YouTube'), h('div.watch-row', {}, input, h('button.primary', { type: 'submit' }, 'Phát'), off, h('button.iconbtn', { type: 'button', 'aria-label': 'Rời màn hình', title: 'Rời màn hình (Esc)', onclick: () => onExit() }, icon('x')))),
    status, recent, h('p.watch-find', {}, 'Tìm trên YouTube: ', searches.map((q, i) => [i ? ', ' : '', h('a', { href: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, target: '_blank', rel: 'noopener' }, q)])));
  off.hidden = !led.on; draw(); const key = (e) => { if (e.key === 'Escape') onExit(); }; addEventListener('keydown', key); root.append(bar);
  return { bar, status: (t) => { status.textContent = t; }, refresh: draw, close() { removeEventListener('keydown', key); bar.remove(); } };
}
