import { h, icon } from './dom.js';
import { NCT_HOME, parseNct } from '../lib/nct.js';

// Cửa sổ nhúng trang nhaccuatui.com. Trang chạy nguyên bản, người dùng tự bấm phát trên đó.
export function createBrowser(root, { onChange }) {
  let win = null, pill = null, frame = null, mini = false;
  const refocus = () => { document.activeElement?.blur(); window.focus(); };
  const api = {
    get open() { return !!win; }, get mini() { return mini; },
    toggle() { if (!win) build(); else api.minimize(!mini); },
    minimize(v) { if (!win || v === mini) return; mini = v; win.classList.toggle('mini', v); win.inert = v; pill.hidden = !v; pill.style.top = innerWidth < 760 ? '178px' : ''; if (v) refocus(); onChange(); },
    close() { if (!win) return; removeEventListener('resize', clamp); win.remove(); pill.remove(); win = pill = frame = null; mini = false; refocus(); onChange(); },
  };
  const place = (x, y) => { win.style.left = `${Math.max(8, Math.min(innerWidth - win.offsetWidth - 8, x))}px`; win.style.top = `${Math.max(8, Math.min(innerHeight - win.offsetHeight - 8, y))}px`; };
  const clamp = () => win && place(win.offsetLeft, win.offsetTop);
  function build() {
    let url = NCT_HOME; const note = h('p.browser-note', { role: 'status' }, 'Bấm phát trên trang. Thu nhỏ cửa sổ thì nhạc vẫn chạy.');
    const newTab = h('a.iconbtn', { href: url, target: '_blank', rel: 'noopener', 'aria-label': 'Mở ở tab mới', title: 'Mở ở tab mới' }, icon('out'));
    // Không có allow-top-navigation: trang bên trong không thể chuyển hướng cả game
    frame = h('iframe', { title: 'Trang nhaccuatui.com', allow: 'autoplay; encrypted-media; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin' }); frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation');
    const go = (u) => { url = u; newTab.href = u; frame.src = u; input.value = u.replace(/^https:\/\/www\./, ''); };
    const input = h('input', { type: 'text', inputMode: 'url', 'aria-label': 'Địa chỉ trang nhaccuatui.com', autocomplete: 'off', spellcheck: false, onfocus: (e) => e.target.select() });
    const bar = h('header.browser-bar', {}, h('b', {}, 'Nghe nhạc'), h('button.iconbtn', { type: 'button', 'aria-label': 'Thu nhỏ', title: 'Thu nhỏ, nhạc vẫn chạy (N)', onclick: () => api.minimize(true) }, icon('min')), h('button.iconbtn', { type: 'button', 'aria-label': 'Đóng và tắt nhạc', title: 'Đóng và tắt nhạc', onclick: () => api.close() }, icon('x')));
    win = h('section.browser', { 'aria-label': 'Trình nghe nhạc nhaccuatui.com' }, bar,
      h('form.browser-nav', { onsubmit: (e) => { e.preventDefault(); const u = parseNct(input.value); if (!u) { note.textContent = 'Chỉ mở được địa chỉ của nhaccuatui.com.'; return; } note.textContent = 'Đang mở trang…'; go(u); input.blur(); } },
        h('button.iconbtn', { type: 'button', 'aria-label': 'Trang chủ', title: 'Trang chủ', onclick: () => go(NCT_HOME) }, icon('home')), h('button.iconbtn', { type: 'button', 'aria-label': 'Tải lại', title: 'Tải lại', onclick: () => { frame.src = url; } }, icon('reload')), input, newTab),
      frame, note);
    frame.addEventListener('load', () => { if (win) note.textContent = 'Bấm phát trên trang. Nếu trang trống, hãy mở ở tab mới bằng nút mũi tên.'; });
    pill = h('button.browser-pill', { type: 'button', hidden: true, 'aria-label': 'Mở lại cửa sổ nghe nhạc', onclick: () => api.minimize(false) }, icon('note'), 'Nghe nhạc');
    let drag = null;
    bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = [e.clientX - win.offsetLeft, e.clientY - win.offsetTop]; bar.setPointerCapture(e.pointerId); win.classList.add('drag'); });
    bar.addEventListener('pointermove', (e) => { if (drag) place(e.clientX - drag[0], e.clientY - drag[1]); });
    for (const t of ['pointerup', 'pointercancel']) bar.addEventListener(t, () => { drag = null; win?.classList.remove('drag'); });
    root.append(win, pill); place(innerWidth < 760 ? 8 : 16, innerWidth < 760 ? 72 : 90); addEventListener('resize', clamp); go(NCT_HOME); onChange();
  }
  return api;
}
