import { words, fills, orders, listenings } from '../data/lesson1.js';

export function shuffle(a, rng = Math.random) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const choice = (options, rng) => { const o = shuffle(options, rng); return { options: o, answer: o.indexOf(options[0]) }; };

export function vocabQuestion(word, dir, rng = Math.random) {
  const key = dir === 'jp' ? 'vi' : 'jp';
  const others = shuffle(words.filter((x) => x.id !== word.id && !(word.sim && x.sim === word.sim)), rng);
  const near = others.filter((x) => x.group === word.group), far = others.filter((x) => x.group !== word.group);
  const picks = [...near.slice(0, 2), ...far, ...near.slice(2)].slice(0, 3);
  return {
    kind: 'vocab', dir, prompt: dir === 'jp' ? 'Từ này nghĩa là gì?' : 'Từ nào đúng nghĩa?', jp: dir === 'jp' ? word.jp : null, text: dir === 'jp' ? null : word.vi,
    ...choice([word[key], ...picks.map((x) => x[key])], rng), jpOptions: dir !== 'jp', say: [{ k: word.say ?? word.k, v: 'f' }], explain: `${word.jp}: ${word.vi}`,
  };
}
export const fillQuestion = (q, rng) => ({
  kind: 'fill', prompt: 'Chọn từ điền vào chỗ trống', jp: q.jp, ...choice(q.options, rng), jpOptions: true, say: [{ k: q.k, v: 'f' }], explain: `${q.why} (${q.vi})`,
});
export const listenQuestion = (q, rng) => ({
  kind: 'listen', prompt: q.q, ...choice(q.options, rng), jpOptions: false, say: q.lines, lines: q.lines, explain: q.options[0],
});
export const orderQuestion = (q, rng) => {
  const all = [...q.tiles, ...(q.extra ?? [])];
  let tiles = shuffle(all, rng);
  if (tiles.join() === all.join()) tiles = [...tiles].reverse();
  return { kind: 'order', prompt: 'Xếp thành câu tiếng Nhật (có 1 mảnh thừa)', text: q.vi, tiles, solution: q.tiles, say: [{ k: q.k, v: 'f' }], explain: q.tiles.join(' ') };
};

export function buildExam(rng = Math.random) {
  const groups = [...new Set(words.map((x) => x.group))];
  const byGroup = shuffle(groups, rng).map((g) => shuffle(words.filter((x) => x.group === g), rng));
  const vocab = [...byGroup.map((g) => g[0]), byGroup[0][1]];
  const points = shuffle([...new Set(fills.map((x) => x.g))], rng);
  return [
    ...vocab.map((x, i) => vocabQuestion(x, i % 2 ? 'vi' : 'jp', rng)),
    ...points.slice(0, 6).map((g) => fillQuestion(shuffle(fills.filter((x) => x.g === g), rng)[0], rng)),
    ...shuffle(orders, rng).slice(0, 3).map((x) => orderQuestion(x, rng)),
    ...shuffle(listenings.filter((x) => x.use === 'exam'), rng).slice(0, 5).map((x) => listenQuestion(x, rng)),
  ];
}
export const PASS = 80;
export const isCorrect = (q, r) => (q.kind === 'order' ? Array.isArray(r) && r.join('|') === q.solution.join('|') : r === q.answer);
export const score = (qs, rs) => Math.round((qs.filter((q, i) => isCorrect(q, rs[i])).length / qs.length) * 100);
