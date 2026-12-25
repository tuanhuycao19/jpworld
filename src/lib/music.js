import { TRACKS, MOODS } from '../data/music.js';
import { audioContext, isSpeaking } from './audio.js';
import { store } from './store.js';

const HOLD = 4; // giây: đi lướt qua một khu thì không đổi nhạc
export function createMusic(onTrack) {
  const decks = new Map(), index = {}; let mood = null, want = null, since = 0, cur = null, level = 0;
  const deck = (id) => {
    if (decks.has(id)) return decks.get(id);
    const el = new Audio(`${import.meta.env.BASE_URL}music/${TRACKS[id].file}.mp3`), ctx = audioContext(), gain = ctx.createGain(); el.preload = 'auto'; gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
    const d = { id, el, gain, v: 0 }; el.onended = () => { el.currentTime = 0; if (cur === d) next(); }; decks.set(id, d); return d;
  };
  const start = (id) => { const d = deck(id); cur = d; d.el.play().then(() => onTrack(TRACKS[id]), () => { /* chưa có thao tác chạm hoặc mất mạng: thử lại ở lần cập nhật sau */ }); };
  const next = () => { const list = MOODS[mood]; index[mood] = ((index[mood] ?? -1) + 1) % list.length; start(list[index[mood]]); };
  let retry = 0;
  return {
    get now() { return cur && { id: cur.id, mood, playing: !cur.el.paused, time: cur.el.currentTime, gain: cur.v }; },
    update(dt, target, scale) {
      const s = store.get().settings, on = s.music && s.musicVolume > 0 && scale > 0 && !document.hidden;
      if (target !== want) { want = target; since = 0; } since += dt;
      if (s.music && (mood === null || (want !== mood && since > HOLD))) { mood = want; const list = MOODS[mood]; if (!cur || !list.includes(cur.id)) { index[mood] ??= 0; start(list[index[mood]]); } }
      const goal = on ? s.musicVolume * scale * (isSpeaking() ? 0.25 : 1) : 0; level += (goal - level) * Math.min(1, dt * (goal < level ? 6 : 1.4)); if (level < 0.002 && !goal) level = 0;
      for (const d of decks.values()) {
        d.fade = Math.max(0, Math.min(1, (d.fade ?? 0) + (d === cur ? dt : -dt) / 2.5)); d.v = level * d.fade; d.gain.gain.value = d.v;
        if (d.v === 0 && !d.el.paused && (d !== cur || !on)) d.el.pause();
      }
      if (on && cur?.el.paused && (retry -= dt) <= 0) { retry = 2; cur.el.play().catch(() => {}); }
    },
    hush() { decks.forEach((d) => d.el.pause()); },
  };
}
