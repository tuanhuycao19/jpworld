import { audioContext } from './audio.js';
import { store } from './store.js';

// Tiếng máy, tiếng lốp rít, còi và còi hụ, tổng hợp trực tiếp bằng Web Audio
export function createEngine() {
  let n = null;
  const make = () => {
    const c = audioContext(), out = c.createGain(), f = c.createBiquadFilter(), eg = c.createGain(), a = c.createOscillator(), b = c.createOscillator(), sub = c.createOscillator(), bg = c.createGain(), sg = c.createGain(); out.gain.value = 0; out.connect(c.destination);
    f.type = 'lowpass'; f.Q.value = 1.5; eg.gain.value = 0; bg.gain.value = 0.45; sg.gain.value = 0.7; sub.type = 'triangle'; a.connect(f); b.connect(bg).connect(f); sub.connect(sg).connect(f); f.connect(eg).connect(out);
    const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const noise = (type, freq, q) => { const s = c.createBufferSource(), w = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; w.type = type; w.frequency.value = freq; w.Q.value = q; g.gain.value = 0; s.connect(w).connect(g).connect(out); s.start(); return { w, g }; };
    const horn = [370, 466].map((x) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = x; g.gain.value = 0; o.connect(g).connect(out); o.start(); return { o, g }; }), siren = c.createOscillator(), vg = c.createGain(), vf = c.createBiquadFilter(); siren.type = 'sawtooth'; vf.type = 'lowpass'; vf.frequency.value = 1500; vg.gain.value = 0; siren.connect(vf).connect(vg).connect(out); siren.start(); [a, b, sub].forEach((o) => o.start());
    return { c, out, f, eg, a, b, sub, skid: noise('bandpass', 1750, 3.5), wind: noise('lowpass', 420, 0.4), horn, siren, vg };
  };
  const set = (p, v, k = 0.04) => p.setTargetAtTime(v, n.c.currentTime, k);
  return {
    start(k) { try { n ??= make(); n.a.type = n.b.type = k.sound.type; n.k = k; const h = k.mass > 5 ? [233, 294] : k.mass < 0.5 ? [520, 655] : [370, 466]; n.horn.forEach((x, i) => { x.o.frequency.value = h[i]; }); } catch { n = null; } },
    update({ rpm, load, slip, speed, horn, siren }, t) {
      if (!n) return; const { base, span } = n.k.sound, hz = base + span * rpm, wob = 1 + Math.sin(t * 31) * 0.006; set(n.out.gain, store.get().settings.mute || document.hidden ? 0 : 1); set(n.a.frequency, hz * wob); set(n.b.frequency, hz * 1.507); set(n.sub.frequency, hz / 2); set(n.f.frequency, 260 + rpm * 1500 + load * 900); set(n.eg.gain, 0.035 + load * 0.035 + rpm * 0.02);
      set(n.skid.g.gain, Math.min(0.09, Math.max(0, slip - 1.6) * 0.022)); set(n.wind.g.gain, Math.min(0.12, (speed / 60) ** 2 * 0.12)); n.horn.forEach((x) => set(x.g.gain, horn ? 0.045 : 0, 0.012));
      set(n.vg.gain, siren ? 0.045 : 0); if (siren) set(n.siren.frequency, n.k.siren === 'fire' ? 480 + 380 * Math.sin(((t % 5) / 5) * Math.PI) : t % 1.6 < 0.8 ? 870 : 700, n.k.siren === 'fire' ? 0.05 : 0.09);
    },
    stop() { if (n) { set(n.out.gain, 0); n.eg.gain.setTargetAtTime(0, n.c.currentTime, 0.05); } },
  };
}
