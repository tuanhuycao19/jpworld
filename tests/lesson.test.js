import { describe, it, expect } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { words, fills, grammar, orders, listenings } from '../src/data/lesson1.js';
import { npcs } from '../src/data/npcs.js';
import { speechList } from '../src/data/speech-list.js';
import { speechKey } from '../src/lib/speech.js';
import { romaji } from '../src/lib/romaji.js';
import { buildExam, vocabQuestion, orderQuestion, isCorrect, score } from '../src/lib/quiz.js';

const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
describe('dữ liệu', () => {
  it('id và nghĩa của từ không trùng', () => { for (const k of ['id', 'jp', 'vi']) expect(new Set(words.map((w) => w[k])).size).toBe(words.length); });
  it('mọi mẫu ngữ pháp đều có bài tập, mỗi câu một chỗ trống', () => { for (const g of grammar) expect(fills.filter((f) => f.g === g.id).length).toBeGreaterThan(1); for (const f of fills) { expect(f.jp.split('＿').length).toBe(2); expect(new Set(f.options).size).toBe(3); } });
  it('mỗi lượt nói có đúng một đáp án và giải thích cho lựa chọn sai', () => { for (const t of npcs.flatMap((n) => n.talk).filter((x) => x.ask)) { expect(t.options.filter((o) => o.ok).length).toBe(1); for (const o of t.options) expect(o.ok || !!o.why).toBe(true); } });
  it('mọi câu đọc đều có file âm thanh, khóa không trùng', () => { const l = speechList(), keys = l.map((x) => speechKey(x.k, x.v)); expect(new Set(keys).size).toBe(l.length); for (const k of keys) { const p = `public/audio/${k}.mp3`; expect(existsSync(p), p).toBe(true); expect(statSync(p).size).toBeGreaterThan(1500); } });
});
describe('romaji', () => {
  it('tách trợ từ', () => { expect(romaji('わたしは がくせいです。')).toBe('watashi wa gakusei desu.'); expect(romaji('ベトナムから きました。')).toBe('betonamu kara kimashita.'); expect(romaji('ジウさんも あおばだいがくの がくせいです。')).toBe('jiusan mo aobadaigaku no gakusei desu.'); expect(romaji('あのひとは だれですか。')).toBe('anohito wa dare desuka.'); });
  it.each([['わたしは がくせいです。', 'watashi wa gakusei desu.'], ['はじめまして。', 'hajimemashite.'], ['いっさい', 'issai'], ['きょうし', 'kyoushi'], ['コンビニ', 'konbini'], ['ソフィー', 'sofii'], ['こんにちは。ハナです。', 'konnichiwa.hanadesu.'], ['じゃ ありません', 'ja arimasen'], ['ジウ', 'jiu'], ['けんきゅうしゃ', 'kenkyuusha'], ['ちゅうごく', 'chuugoku'], ['はい', 'hai']])('%s', (a, b) => expect(romaji(a).replace(/\s/g, '')).toBe(b.replace(/\s/g, '')));
});
describe('đề kiểm tra', () => {
  it('300 đề đều đủ 20 câu, đáp án hợp lệ, lựa chọn không trùng', () => {
    for (let s = 1; s <= 300; s++) { const e = buildExam(rng(s)); expect(e.map((q) => q.kind).sort().join()).toBe([...Array(6).fill('fill'), ...Array(5).fill('listen'), ...Array(3).fill('order'), ...Array(6).fill('vocab')].join()); for (const q of e) if (q.options) { expect(new Set(q.options).size).toBe(q.options.length); expect(q.options[q.answer]).toBeDefined(); } }
  });
  it('từ gần nghĩa không làm đáp án nhiễu', () => { for (let s = 1; s < 80; s++) { const q = vocabQuestion(words.find((w) => w.id === 'sensei'), 'jp', rng(s)); expect(q.options.some((o) => o.startsWith('giáo viên'))).toBe(false); } });
  it('chấm điểm', () => { const e = buildExam(rng(5)), all = e.map((q) => (q.kind === 'order' ? q.solution : q.answer)); expect(score(e, all)).toBe(100); expect(score(e, [])).toBe(0); const some = [...all]; some[0] = -1; expect(score(e, some)).toBe(95); for (const o of orders) expect(isCorrect(orderQuestion(o, rng(3)), o.tiles)).toBe(true); });
  it('bài nghe trong đề không lặp bài luyện', () => { expect(listenings.filter((l) => l.use === 'exam').length).toBeGreaterThanOrEqual(5); });
});
