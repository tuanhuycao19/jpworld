import * as THREE from 'three';
export const JP = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif';

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function fit(g, text, maxW, size, weight = 700, font = JP) {
  do { g.font = `${weight} ${size}px ${font}`; size -= 2; } while (g.measureText(text).width > maxW && size > 10);
}
// Mặt tiền: một ô texture = 4 cửa sổ x 4 tầng (16m x 14m)
export function facade(wall, glass, style, seed) {
  let s = seed * 7919 + 13; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const lit = Array.from({ length: 16 }, () => rnd() < 0.55);
  const make = (night) => canvasTexture(256, 256, (g) => {
    g.fillStyle = night ? '#000' : wall; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = c * 64, y = r * 64, on = lit[r * 4 + c];
      const [a, b, w, h] = style === 'band' ? [0, 16, 64, 34] : style === 'tall' ? [10, 5, 44, 54] : [12, 14, 40, 34];
      g.fillStyle = night ? (on ? (rnd() < 0.7 ? '#ffd69a' : '#cfe6ff') : '#0b1020') : glass; g.fillRect(x + a, y + b, w, h);
      if (!night) {
        g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(x + a + w * 0.5, y + b); g.lineTo(x + a, y + b + h * 0.8); g.fill();
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, y + 61, 64, 3);
      }
      if (style !== 'tall') { g.fillStyle = night ? '#000' : wall; g.fillRect(x + 31, y + b, 3, h); }
    }
  });
  const m = make(false), e = make(true);
  [m, e].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.75 });
}
export function signMaterial(text, { w, h, bg = '#fff', fg = '#222', vertical = false, sub = '', border = '' }) {
  const k = 512 / Math.max(w, h), W = Math.max(64, Math.round(w * k)), H = Math.max(64, Math.round(h * k));
  const t = canvasTexture(W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.min(W, H) * 0.08; g.strokeRect(0, 0, W, H); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) {
      const n = [...text], step = (H * 0.94) / n.length, size = Math.min(step * 0.9, W * 0.78);
      n.forEach((c, i) => {
        g.save(); g.font = `700 ${size}px ${JP}`; g.translate(W / 2, H * 0.03 + step * (i + 0.5));
        if (c === 'ー') g.rotate(Math.PI / 2);
        g.fillText(c, 0, 0); g.restore();
      });
    } else {
      fit(g, text, W * 0.9, H * (sub ? 0.52 : 0.68)); g.fillText(text, W / 2, H * (sub ? 0.38 : 0.52));
      if (sub) { fit(g, sub, W * 0.9, H * 0.24, 500); g.fillText(sub, W / 2, H * 0.78); }
    }
  });
  return new THREE.MeshBasicMaterial({ map: t });
}
export function drawBoard(g, W, H, { title = '', main = '', sub = '', lines = [], page = '' }) {
  g.fillStyle = '#1f4a3d'; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.05; g.fillStyle = '#fff';
  for (let i = 0; i < 14; i++) g.fillRect((i * 97) % W, (i * 61) % H, 180, 26);
  g.globalAlpha = 1; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#f4d56b'; fit(g, title, W - 220, 40, 500); g.fillText(title, 44, 50);
  g.textAlign = 'right'; g.fillText(page, W - 44, 50); g.textAlign = 'center';
  g.fillStyle = '#f7f5ea';
  if (main) { fit(g, main, W - 90, lines.length ? 84 : 150); g.fillText(main, W / 2, lines.length ? 132 : H * 0.48); }
  if (sub) { g.fillStyle = '#ffc2cf'; fit(g, sub, W - 90, lines.length ? 40 : 46, 500, `"Be Vietnam Pro", ${JP}`); g.fillText(sub, W / 2, lines.length ? 222 : H * 0.78); }
  g.fillStyle = '#e8efe6';
  lines.forEach((t, i) => { fit(g, t, W - 110, 52, 500); g.fillText(t, W / 2, 302 + i * 64); });
}
