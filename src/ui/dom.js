import { romaji } from '../lib/romaji.js';
import { say } from '../lib/audio.js';

export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style') Object.entries(v).forEach(([a, b]) => el.style.setProperty(a, b)); else if (k in el && k !== 'list') el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false)); return el;
}
const ICON = {
  sound: 'M4 9v6h4l5 4V5L8 9H4zm12-1a5 5 0 0 1 0 8m2.500-11a9 9 0 0 1 0 14', x: 'M6 6l12 12M18 6L6 18', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13', gear: 'M4 7h10m4 0h2M4 17h2m4 0h10M14 4v6M6 14v6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10l2 2M19 5l-2 2M7 17l-2 2', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
  note: 'M9 18V6l11-2v11M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm11-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', min: 'M6 18h12', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', reload: 'M20 5v5h-5M19.500 10A8 8 0 1 0 20 14', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  car: 'M3 16v-4l2-1 2-5h10l2 5 2 1v4h-2M3 16h2m4 0h6M5 11h14M9 16.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  check: 'M5 12l5 5L20 7',
};
export function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[n]); s.append(p); return s; }
export const playBtn = (lines, label = 'Nghe') => h('button.play', { type: 'button', 'aria-label': label, title: label, onclick: async (e) => { const b = e.currentTarget; b.classList.add('on'); await say(lines); b.classList.remove('on'); } }, icon('sound'));
export const jpText = (x, big = '') => h(`span.jp${big ? '.' + big : ''}`, { lang: 'ja' }, x);
export const line = (x, v = 'f', { kanji = false } = {}) => h('div.line', {}, playBtn({ k: x.say ?? x.k, v }), h('div', {}, jpText(x.jp), kanji && x.k && x.k.replace(/\s/g, '') !== x.jp.replace(/\s/g, '') ? h('span.kanji', { lang: 'ja' }, x.k) : null, h('span.romaji', {}, romaji(x.jp)), h('span.vi', {}, x.vi)));
