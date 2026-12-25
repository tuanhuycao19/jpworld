import { speechKey } from './speech.js';
import { store } from './store.js';

let ctx, player = null, token = 0, talking = 0;
export function audioContext() { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
export const isSpeaking = () => talking > 0;
const base = import.meta.env.BASE_URL;
const pitch = { f: 1.08, m: 0.72, c: 1.45 };
const jaVoice = () => globalThis.speechSynthesis?.getVoices().find((v) => /^ja/i.test(v.lang));
globalThis.speechSynthesis?.getVoices();
export const hasDeviceVoice = () => !!jaVoice();

function device(text, v, id) {
  return new Promise((ok, bad) => {
    const u = new SpeechSynthesisUtterance(text), timer = setTimeout(() => bad(new Error('timeout')), 2500);
    u.voice = jaVoice(); u.lang = 'ja-JP'; u.rate = 0.88; u.pitch = pitch[v] ?? 1;
    u.onstart = () => clearTimeout(timer); u.onend = () => { clearTimeout(timer); ok(); };
    u.onerror = (e) => { clearTimeout(timer); if (id !== token || /interrupted|canceled/.test(e.error)) ok(); else bad(e); };
    speechSynthesis.speak(u);
  });
}
const file = (text, v) => new Promise((ok, bad) => {
  const a = new Audio(`${base}audio/${speechKey(text, v)}.mp3`); player = a; a.onended = ok; a.onpause = ok; a.onerror = () => bad(new Error('audio')); a.play().catch(bad);
});
export function stop() { token++; if (player) { player.pause(); player = null; } globalThis.speechSynthesis?.cancel(); }

// lines: { k, v } hoặc mảng. Dùng giọng của máy nếu có, nếu không thì phát file đi kèm.
export async function say(lines) { talking++; try { return await speak(lines); } finally { talking--; } }
async function speak(lines) {
  stop(); const id = token;
  for (const x of [lines].flat()) {
    if (id !== token) return false;
    const v = x.v ?? 'f', text = x.say ?? x.k;
    try { if (store.get().settings.device && jaVoice()) { try { await device(text, v, id); } catch { if (id === token) { speechSynthesis.cancel(); await file(text, v); } } } else await file(text, v); } catch { return false; }
    if ([lines].flat().length > 1) await new Promise((r) => setTimeout(r, 280));
  }
  return id === token;
}
const notes = { ok: [659, 880], bad: [233, 196], pick: [784, 988, 1175], step: [440], win: [523, 659, 784, 1047, 784, 1047] };
export function sfx(name) {
  if (store.get().settings.mute) return;
  try {
    audioContext(); notes[name].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.1; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4); });
  } catch { /* trình duyệt chặn âm thanh */ }
}
