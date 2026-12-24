import { h, icon, jpText, line, playBtn } from './dom.js';
import { runQuiz, review } from './quiz.js';
import { vocabGroups, words, grammar, fills, orders, listenings, ages } from '../data/lesson1.js';
import { teacher } from '../data/npcs.js';
import { buildExam, vocabQuestion, fillQuestion, orderQuestion, listenQuestion, isCorrect, score, shuffle, PASS } from '../lib/quiz.js';
import { store } from '../lib/store.js';
import { say, sfx, stop } from '../lib/audio.js';
import { romaji } from '../lib/romaji.js';

export const steps = [
  { id: 'vocab', jp: 'ことば', vi: 'Từ vựng', done: (s) => s.known.length >= words.length * 0.7, note: (s) => `Đã nhớ ${s.known.length}/${words.length} từ` },
  { id: 'grammar', jp: 'ぶんぽう', vi: 'Ngữ pháp', done: (s) => s.grammar.length >= grammar.length, note: (s) => `Xong ${s.grammar.length}/${grammar.length} mẫu câu` },
  { id: 'listen', jp: 'ききとり', vi: 'Luyện nghe', done: (s) => s.listened, note: (s) => (s.listened ? 'Đã hoàn thành' : '6 bài nghe ngắn') },
  { id: 'exam', jp: 'テスト', vi: 'Kiểm tra', done: (s) => (s.best ?? 0) >= PASS, note: (s) => (s.best == null ? '20 câu, đạt từ 80 điểm' : `Cao nhất: ${s.best} điểm`) },
];

export function openClass(root, { board, onExit, onPass }) {
  const body = h('div.panel-body'), title = h('h2'), back = h('button.iconbtn', { type: 'button', 'aria-label': 'Về danh sách bài', onclick: () => leave(menu) }, icon('left'));
  const panel = h('section.class-panel', { 'aria-label': 'Lớp học' }, h('header', {}, back, title, h('button.iconbtn', { type: 'button', 'aria-label': 'Ra khỏi lớp', title: 'Ra khỏi lớp', onclick: () => leave(() => { onExit(); }) }, icon('x'))), body);
  root.append(panel); let examining = false, keyFn = null;
  const leave = (next) => { if (examining && !confirm('Bài kiểm tra chưa nộp. Bỏ bài này?')) return; setExam(false); stop(); next(); };
  const setExam = (v) => { examining = v; document.body.classList.toggle('exam', v); };
  const page = (t, home, ...kids) => { keyFn = null; title.textContent = t; back.hidden = home; body.replaceChildren(...kids.flat().filter(Boolean)); body.scrollTop = 0; };
  const onKey = (e) => keyFn?.(e); addEventListener('keydown', onKey);

  function menu() {
    const s = store.get();
    page('第1課 · Bài 1', true, h('p.lead', {}, 'Học theo thứ tự hoặc chọn phần bạn cần.'), h('ol.railway', {}, steps.map((x) => h('li', { class: x.done(s) ? 'done' : '' }, h('button', { type: 'button', onclick: () => ({ vocab, grammar: grammarList, listen, exam: examIntro })[x.id]() }, h('i.stop', {}, x.done(s) ? icon('check') : null), h('span', {}, jpText(x.jp), h('b', {}, x.vi), h('small', {}, x.note(s))), icon('right'))))));
    board({ title: 'だい１か', main: 'はじめまして', sub: 'Rất vui được gặp bạn', lines: ['わたしは がくせいです。'] });
  }
  function vocab() {
    const s = store.get();
    page('Từ vựng', false, h('div.groups', {}, vocabGroups.map((g) => h('button.group', { type: 'button', onclick: () => cards(g) }, h('b', {}, g.title), h('small', {}, `${g.words.filter((w) => s.known.includes(w.id)).length}/${g.words.length} đã nhớ`)))), h('button.group.wide', { type: 'button', onclick: ageTable }, h('b', {}, 'Bảng đọc tuổi'), h('small', {}, 'Có vài số tuổi đọc đặc biệt')), h('button.primary', { type: 'button', onclick: () => practice(shuffle(words).slice(0, 10).map((w, i) => vocabQuestion(w, i % 2 ? 'vi' : 'jp')), 'Luyện từ vựng', vocab) }, 'Luyện 10 từ ngẫu nhiên'));
    board({ title: 'ことば', main: 'ことば', sub: `${words.length} từ và cụm từ` });
  }
  function cards(g) {
    let i = 0, open = false;
    const draw = (speak) => {
      const w = g.words[i], known = store.get().known.includes(w.id);
      board({ title: `ことば · ${g.title}`, main: w.jp, sub: open ? w.vi : '', page: `${i + 1} / ${g.words.length}` });
      page(g.title, false, h('button.card', { type: 'button', 'aria-label': open ? 'Úp thẻ' : 'Lật thẻ xem nghĩa', onclick: () => { open = !open; draw(); } }, jpText(w.jp, 'big'), w.k !== w.jp && !w.jp.includes('～') || w.id === 'jin' || w.id === 'sai' ? h('span.kanji', { lang: 'ja' }, w.jp.startsWith('～') ? `～${w.k}` : w.k) : null, h('span.romaji', {}, romaji(w.jp)), open ? h('strong', {}, w.vi) : h('span.hint', {}, 'Chạm để xem nghĩa')),
        open && w.note ? h('p.note', {}, w.note) : null,
        h('div.row', {}, h('button.iconbtn', { type: 'button', 'aria-label': 'Từ trước', onclick: () => go(-1) }, icon('left')), playBtn({ k: w.say ?? w.k, v: 'f' }), h(`button.toggle${known ? '.on' : ''}`, { type: 'button', 'aria-pressed': String(known), onclick: () => { known ? store.remove('known', w.id) : (store.add('known', w.id), sfx('ok')); draw(); } }, known ? 'Đã nhớ' : 'Đánh dấu đã nhớ'), h('button.iconbtn', { type: 'button', 'aria-label': 'Từ sau', onclick: () => go(1) }, icon('right'))),
        h('div.wordlist', {}, g.words.map((x, n) => h(`button${n === i ? '.cur' : ''}`, { type: 'button', lang: 'ja', onclick: () => { i = n; open = false; draw(true); } }, x.jp))),
        h('button.primary', { type: 'button', onclick: () => practice(shuffle(g.words).map((x, n) => vocabQuestion(x, n % 2 ? 'vi' : 'jp')), g.title, () => cards(g)) }, 'Luyện nhóm từ này'));
      keyFn = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
      if (speak) say({ k: w.say ?? w.k, v: 'f' });
    };
    const go = (d) => { i = (i + d + g.words.length) % g.words.length; open = false; draw(true); };
    draw(true);
  }
  function ageTable() {
    page('Bảng đọc tuổi', false, h('p.lead', {}, 'Số + さい. Những ô tô màu có cách đọc biến âm hoặc riêng biệt, cần nhớ kỹ.'), h('div.ages', {}, ages.map((a) => h(`button${a.irregular ? '.odd' : ''}`, { type: 'button', onclick: () => { board({ title: 'なんさいですか', main: a.jp, sub: `${a.n} tuổi` }); say({ k: a.k, v: 'f' }); } }, h('b', {}, a.n), jpText(a.jp), h('span.romaji', {}, romaji(a.jp))))));
    board({ title: 'なんさいですか', main: '～さい', sub: '~ tuổi' });
  }
  function grammarList() {
    const s = store.get();
    page('Ngữ pháp', false, h('div.groups.one', {}, grammar.map((g) => h('button.group', { type: 'button', onclick: () => point(g) }, jpText(g.title), h('small', {}, g.vi, s.grammar.includes(g.id) ? ' · đã xong' : '')))), h('button.primary', { type: 'button', onclick: () => practice(shuffle(orders).slice(0, 5).map((o) => orderQuestion(o)), 'Sắp xếp câu', grammarList) }, 'Luyện sắp xếp câu'));
    board({ title: 'ぶんぽう', main: 'ぶんぽう', sub: 'Các mẫu câu của bài 1' });
  }
  function point(g) {
    page(g.vi, false, h('p.pattern', { lang: 'ja' }, g.title), g.explain.map((t) => h('p', {}, t)), h('h3', {}, 'Ví dụ'), g.ex.map((x) => line(x, 'f', { kanji: true })), h('button.primary', { type: 'button', onclick: () => practice(shuffle(fills.filter((f) => f.g === g.id)).map((f) => fillQuestion(f)), g.vi, grammarList, () => store.add('grammar', g.id)) }, 'Làm bài tập mẫu này'));
    board({ title: 'ぶんぽう', main: g.title, sub: g.vi, lines: g.ex.slice(0, 1).flatMap((x) => (x.jp.length > 24 ? x.jp.split(/(?<=。) /) : [x.jp])) });
  }
  function listen() { practice(listenings.filter((x) => x.use === 'class').map((x) => listenQuestion(x)), 'Luyện nghe', menu, () => store.set({ listened: true })); }
  function practice(qs, name, after, complete) {
    page(name, false);
    runQuiz(body, qs, { instant: true, onBoard: board, onDone: (rs) => {
      const right = qs.filter((q, i) => isCorrect(q, rs[i])).length, ok = right / qs.length >= 0.6; if (ok) complete?.(); sfx(ok ? 'win' : 'bad');
      page(name, false, h('div.result', {}, h('p.score', {}, `${right}/${qs.length}`), h('p', {}, ok ? 'Bạn đã nắm được phần này.' : 'Cần đúng từ 60% để hoàn thành. Ôn lại rồi thử lần nữa nhé.')), review(qs, rs), h('button.primary', { type: 'button', onclick: after }, 'Tiếp tục'), h('button.ghost', { type: 'button', onclick: () => practice(shuffle(qs), name, after, complete) }, 'Làm lại'));
      board({ title: 'けっか', main: `${right} / ${qs.length}`, sub: ok ? 'Làm tốt lắm!' : 'Thử lại nhé' });
    } });
  }
  function examIntro() {
    const s = store.get();
    page('Kiểm tra bài 1', false, h('ul.facts', {}, h('li', {}, h('b', {}, '20 câu'), ' lấy ngẫu nhiên, mỗi lần một đề'), h('li', {}, h('b', {}, '6 từ vựng, 6 ngữ pháp, 3 sắp xếp câu, 5 nghe')), h('li', {}, 'Đạt từ ', h('b', {}, `${PASS} điểm`)), h('li', {}, 'Romaji và nghĩa tiếng Việt của câu được ẩn, đáp án chỉ hiện sau khi nộp')), s.best != null ? h('p.lead', {}, `Điểm cao nhất: ${s.best}. Số lần thi: ${s.tries}.`) : null, h('button.primary', { type: 'button', onclick: exam }, 'Bắt đầu làm bài'));
    board({ title: 'テスト', main: 'がんばって！', sub: 'Cố lên!' });
  }
  function exam() {
    const qs = buildExam(); page('Kiểm tra bài 1', false); setExam(true);
    runQuiz(body, qs, { instant: false, onBoard: board, onDone: (rs) => {
      setExam(false); const pts = score(qs, rs), pass = pts >= PASS, s = store.get(); store.set({ best: Math.max(s.best ?? 0, pts), tries: s.tries + 1 }); sfx(pass ? 'win' : 'bad');
      const by = [['vocab', 'Từ vựng'], ['fill', 'Ngữ pháp'], ['order', 'Sắp xếp'], ['listen', 'Nghe']].map(([k, n]) => { const x = qs.map((q, i) => [q, rs[i]]).filter(([q]) => q.kind === k); return h('div', {}, h('small', {}, n), h('b', {}, `${x.filter(([q, r]) => isCorrect(q, r)).length}/${x.length}`)); });
      page('Kết quả', false, pass ? h('div.cert', {}, h('span', { lang: 'ja' }, '合格'), h('h3', {}, 'Giấy chứng nhận bài 1'), h('p', {}, s.profile?.name ?? 'Bạn', ' đã vượt qua bài kiểm tra với ', h('b', {}, `${pts} điểm`)), h('small', {}, new Date().toLocaleDateString('vi-VN'))) : h('div.result', {}, h('p.score', {}, `${pts} điểm`), h('p', {}, `Cần ${PASS} điểm để đạt. Xem lại các câu sai bên dưới rồi thi lại nhé.`)), h('div.stats', {}, by), review(qs, rs),
        pass ? h('button.primary', { type: 'button', onclick: () => leave(() => { onExit(); onPass(); }) }, 'Ra phố xem pháo hoa') : h('button.primary', { type: 'button', onclick: exam }, 'Thi lại với đề mới'), h('button.ghost', { type: 'button', onclick: menu }, 'Về danh sách bài'));
      board({ title: 'けっか', main: pass ? 'ごうかく！' : 'もう いちど', sub: pass ? `Đạt: ${pts} điểm` : `${pts} điểm. Thử lại nhé` });
    } });
  }
  menu(); say({ ...teacher.greet, v: teacher.voice });
  return { panel, close() { removeEventListener('keydown', onKey); setExam(false); stop(); panel.remove(); } };
}
