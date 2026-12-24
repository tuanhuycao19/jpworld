import { words, grammar, fills, orders, listenings, ages, countries, jobs, intro } from './lesson1.js';
import { npcs, teacher } from './npcs.js';

// Mọi câu mà game có thể đọc: { k: văn bản, v: giọng, jp: kana để đối chiếu cách đọc }
export function speechList() {
  const out = [];
  const add = (x, v = 'f') => out.push({ k: x.say ?? x.k, v, jp: x.jp });
  words.forEach((x) => add(x));
  grammar.forEach((g) => g.ex.forEach((x) => add(x)));
  fills.forEach((q) => add({ k: q.k, jp: q.jp.replace('＿', q.options[0]) }));
  orders.forEach((q) => add({ k: q.k, jp: q.tiles.join(' ') }));
  listenings.forEach((q) => q.lines.forEach((x) => add(x, x.v)));
  ages.forEach((x) => add(x));
  [intro.hello, intro.bye, ...countries.map(intro.from), ...jobs.map(intro.job)].forEach((x) => add(x));
  add(teacher.greet);
  npcs.forEach((p) => p.talk.forEach((t) => (t.n ? add(t.n, p.voice) : t.options.forEach((x) => add(x)))));
  const seen = new Map();
  out.forEach((x) => seen.set(`${x.v}|${x.k}`, x));
  return [...seen.values()];
}
