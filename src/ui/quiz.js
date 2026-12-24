import { h, jpText, playBtn } from './dom.js';
import { say, sfx, stop } from '../lib/audio.js';
import { isCorrect } from '../lib/quiz.js';

const names = { vocab: 'Từ vựng', fill: 'Ngữ pháp', order: 'Sắp xếp câu', listen: 'Nghe' };
// instant = báo đúng sai ngay (luyện tập); ngược lại là chế độ thi.
export function runQuiz(el, questions, { instant, onBoard, onDone }) {
  let i = 0; const results = [];
  const show = () => {
    const q = questions[i]; let picked = q.kind === 'order' ? [] : null, locked = false;
    onBoard?.({ title: instant ? 'れんしゅう · Luyện tập' : 'テスト · Kiểm tra', main: q.jp ?? (q.kind === 'listen' ? 'きいて ください' : 'もんだい'), sub: q.kind === 'listen' ? 'Hãy nghe' : q.text ?? '', page: `${i + 1} / ${questions.length}` });
    const feedback = h('div.feedback', { role: 'status' }), next = h('button.primary', { type: 'button', disabled: true, onclick: submit }, instant ? 'Kiểm tra đáp án' : i === questions.length - 1 ? 'Nộp bài' : 'Câu tiếp theo');
    let area;
    if (q.kind === 'order') {
      const line = h('div.answer', { 'aria-label': 'Câu của bạn' }), pool = h('div.tiles');
      const draw = () => {
        line.replaceChildren(...(picked.length ? picked.map((t) => h('button.tile', { type: 'button', lang: 'ja', onclick: () => { if (locked) return; picked = picked.filter((x) => x !== t); draw(); } }, t.t)) : [h('span.hint', {}, 'Chạm vào các mảnh theo thứ tự')]));
        pool.replaceChildren(...bag.map((t) => h('button.tile', { type: 'button', lang: 'ja', disabled: picked.includes(t), onclick: () => { if (locked) return; picked.push(t); draw(); } }, t.t))); next.disabled = !picked.length;
      };
      const bag = q.tiles.map((t) => ({ t })); draw(); area = [line, pool];
    } else {
      area = [h('div.options', { role: 'radiogroup' }, q.options.map((o, n) => h('button.option', { type: 'button', role: 'radio', 'aria-checked': 'false', onclick: (e) => {
        if (locked) return; picked = n; el.querySelectorAll('.option').forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget))); next.disabled = false;
      } }, h('span.num', {}, n + 1), q.jpOptions ? jpText(o) : h('span', {}, o))))];
    }
    function submit() {
      if (locked) return advance();
      const r = q.kind === 'order' ? picked.map((x) => x.t) : picked; results[i] = r; const ok = isCorrect(q, r);
      if (!instant) return advance();
      locked = true; sfx(ok ? 'ok' : 'bad'); feedback.className = `feedback ${ok ? 'ok' : 'bad'}`; feedback.replaceChildren(h('b', {}, ok ? 'Đúng rồi. ' : 'Chưa đúng. '), h('span', {}, q.kind === 'order' && ok ? q.text : q.explain));
      el.querySelectorAll('.option').forEach((b, n) => { if (n === q.answer) b.classList.add('right'); else if (n === r) b.classList.add('wrong'); });
      if (q.lines) feedback.append(...q.lines.map((x) => h('div.script', {}, jpText(x.jp), h('small', {}, x.vi)))); else say(q.say);
      next.textContent = i === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'; next.focus();
    }
    const advance = () => { stop(); if (++i < questions.length) show(); else onDone(results); };
    el.replaceChildren(h('div.quiz', {}, h('div.qhead', {}, h('span.tag', {}, names[q.kind]), h('span', {}, `Câu ${i + 1}/${questions.length}`)), h('progress', { max: questions.length, value: i, 'aria-label': 'Tiến độ' }),
      h('h3', {}, q.prompt), q.jp ? h('p.stem', { lang: 'ja' }, q.jp) : null, q.text ? h('p.stem.vn', {}, q.text) : null,
      q.kind === 'listen' ? h('button.listen', { type: 'button', onclick: () => say(q.say) }, playIcon(), 'Nghe lại') : null, area, feedback, next));
    el.scrollTop = 0; if (q.kind === 'listen') say(q.say);
  };
  const playIcon = () => playBtn([]).firstChild;
  const keys = (e) => { if (!el.isConnected || !el.querySelector('.quiz')) return removeEventListener('keydown', keys); const b = el.querySelectorAll('.option')[+e.key - 1]; if (b) b.click(); };
  addEventListener('keydown', keys); show();
}
export function review(questions, results) {
  const label = (q, r) => (q.kind === 'order' ? (r ?? []).join(' ') : q.options[r]);
  const wrong = questions.map((q, i) => ({ q, r: results[i] })).filter(({ q, r }) => !isCorrect(q, r));
  return wrong.length ? h('div.review', {}, h('h3', {}, 'Xem lại câu sai'), wrong.map(({ q, r }) => h('div.item', {}, h('p', {}, h('b', {}, q.jp ? jpText(q.jp) : q.lines ? q.prompt : q.text)), q.lines?.map((x) => h('div.script', {}, jpText(x.jp), h('small', {}, x.vi))), h('p.no', {}, 'Bạn chọn: ', label(q, r) || 'bỏ trống'), h('p.yes', {}, 'Đáp án: ', q.kind === 'order' ? q.solution.join(' ') : q.options[q.answer]), q.kind !== 'order' && q.kind !== 'listen' ? h('small', {}, q.explain) : null, playBtn(q.say)))) : null;
}
