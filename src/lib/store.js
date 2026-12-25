const KEY = 'tokyo-sanpo-v1';
const fresh = () => ({ profile: null, met: [], found: [], known: [], grammar: [], listened: false, best: null, tries: 0, videos: [], laps: {}, settings: { romaji: true, vi: true, mute: false, music: true, musicVolume: 0.5, time: 'day', device: true } });
let data = fresh();
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') data = { ...data, ...d, settings: { ...data.settings, ...d.settings } }; } catch { /* dữ liệu hỏng: bắt đầu lại */ }
const subs = new Set();
export const store = {
  get: () => data,
  set(patch) { data = { ...data, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* chế độ riêng tư */ } subs.forEach((f) => f(data)); },
  add(key, id) { if (data[key].includes(id)) return false; store.set({ [key]: [...data[key], id] }); return true; },
  remove(key, id) { store.set({ [key]: data[key].filter((x) => x !== id) }); },
  setting(k, v) { store.set({ settings: { ...data.settings, [k]: v } }); },
  reset() { const settings = data.settings; data = fresh(); store.set({ settings }); },
  on(f) { subs.add(f); f(data); return () => subs.delete(f); },
};
