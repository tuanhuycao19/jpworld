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
// Mặt tiền: một ô texture = 4 cửa sổ x 4 tầng (16m x 14m), kèm bản phát sáng ban đêm và bản độ nhám/độ nổi
export function facade(wall, glass, style, seed) {
  let s = seed * 7919 + 13; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cells = Array.from({ length: 16 }, () => ({ lit: rnd() < 0.55, warm: rnd() < 0.7, curtain: rnd(), ac: rnd() < 0.3, shade: rnd() }));
  const N = 512, C = 128, box = style === 'band' ? [0, 30, 128, 70] : style === 'tall' ? [16, 8, 96, 110] : [22, 26, 84, 70];
  const each = (g, fn) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) fn(cells[r * 4 + c], c * C + box[0], r * C + box[1], box[2], box[3], c * C, r * C); };
  const day = canvasTexture(N, N, (g) => {
    g.fillStyle = wall; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.06)'; g.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 5, 2 + rnd() * 3); }
    g.fillStyle = 'rgba(0,0,0,.1)';
    if (style === 'std') for (let y = 0; y < N; y += 8) { g.fillRect(0, y, N, 1); for (let x = (y / 8) % 2 ? 8 : 0; x < N; x += 16) g.fillRect(x, y, 1, 8); } else for (let i = 0; i < N; i += 64) g.fillRect(i, 0, 1.5, N);
    each(g, (k, x, y, w, h, cx, cy) => {
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 4, y - 5, w + 8, h + 10); g.fillStyle = style === 'tall' ? '#3c4552' : '#eef0ee'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
      const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); gr.addColorStop(0, '#dcecf4'); gr.addColorStop(0.35, glass); gr.addColorStop(1, '#33475a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
      if (k.curtain > 0.45) { g.fillStyle = k.shade > 0.5 ? 'rgba(244,236,216,.75)' : 'rgba(206,222,226,.7)'; const q = w * (0.14 + k.shade * 0.16); g.fillRect(x, y, q, h); g.fillRect(x + w - q, y, q, h); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < q; i += 5) { g.fillRect(x + i, y, 1.5, h); g.fillRect(x + w - i, y, 1.5, h); } }
      else if (k.curtain < 0.2) { g.fillStyle = 'rgba(240,240,232,.72)'; for (let i = 0; i < h * (0.3 + k.shade * 0.4); i += 5) g.fillRect(x, y + i, w, 3.4); }
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x + w * 0.52, y); g.lineTo(x + w * 0.72, y); g.lineTo(x + w * 0.4, y + h); g.lineTo(x + w * 0.2, y + h); g.fill();
      g.fillStyle = style === 'tall' ? '#3c4552' : '#e3e6e4'; g.fillRect(x + w / 2 - 2, y, 4, h); if (style !== 'band') g.fillRect(x, y + h * 0.34, w, 3);
      g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 6, y + h + 4, w + 12, 4); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x - 6, y + h + 8, w + 12, 3);
      if (style === 'std' && k.ac) { const ax = cx + C / 2 - 20, ay = cy + 106; g.fillStyle = '#d8dad6'; g.fillRect(ax, ay, 40, 18); g.fillStyle = '#6f7678'; g.beginPath(); g.arc(ax + 13, ay + 9, 7, 0, 7); g.fill(); g.fillStyle = '#9ba1a2'; for (let i = 0; i < 4; i++) g.fillRect(ax + 25, ay + 3 + i * 4, 12, 1.5); }
      if (style !== 'std') { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(cx, cy + C - 4, C, 3); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(cx, cy + C - 1, C, 1); }
    });
    for (let i = 0; i < 30; i++) { const x = rnd() * N, y = rnd() * N, g2 = g.createLinearGradient(0, y, 0, y + 70); g2.addColorStop(0, 'rgba(50,40,30,.12)'); g2.addColorStop(1, 'rgba(50,40,30,0)'); g.fillStyle = g2; g.fillRect(x, y, 3 + rnd() * 5, 70); }
  });
  const night = canvasTexture(N, N, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); each(g, (k, x, y, w, h) => {
    if (!k.lit) { g.fillStyle = '#080c18'; g.fillRect(x, y, w, h); return; }
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, k.warm ? '#ffe2ab' : '#d8eaff'); gr.addColorStop(1, k.warm ? '#c98a4a' : '#7f9cc4'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (k.curtain > 0.45) { g.fillStyle = 'rgba(70,40,20,.5)'; const q = w * (0.14 + k.shade * 0.16); g.fillRect(x, y, q, h); g.fillRect(x + w - q, y, q, h); } else if (k.shade > 0.6) { g.fillStyle = 'rgba(40,25,20,.55)'; g.fillRect(x + w * 0.62, y + h * 0.55, w * 0.24, h * 0.45); }
    g.fillStyle = '#1a1410'; g.fillRect(x + w / 2 - 2, y, 4, h);
  }); });
  const relief = canvasTexture(256, 256, (g) => { g.scale(0.5, 0.5); g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, N, N); each(g, (k, x, y, w, h) => { g.fillStyle = '#fff'; g.fillRect(x - 5, y - 5, w + 10, h + 13); g.fillStyle = '#242424'; g.fillRect(x, y, w, h); }); });
  relief.colorSpace = THREE.NoColorSpace; [day, night, relief].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  return grounded(new THREE.MeshStandardMaterial({ map: day, emissiveMap: night, emissive: '#ffffff', emissiveIntensity: 0, roughnessMap: relief, roughness: 1, bumpMap: relief, bumpScale: 2.2 }));
}
// Tối nhẹ ở chân công trình, giả bóng tiếp xúc với mặt đất
export function grounded(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vGroundY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGroundY = (modelMatrix * vec4(transformed, 1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGroundY;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.7, 1., smoothstep(0., 1.8, vGroundY));');
  };
  return mat;
}
// Mặt đất: hạt nhỏ lặp lại theo tọa độ thế giới để nhìn gần vẫn có chi tiết
let grain;
export function grainy(mat, scale = 0.32, amount = 0.42) {
  grain ??= (() => { const t = canvasTexture(256, 256, (g) => { const d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 120 + (Math.random() < 0.02 ? (Math.random() - 0.5) * 180 : 0); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; })();
  mat.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: grain };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGrain;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvGrain = (modelMatrix * vec4(transformed, 1.)).xz * ${scale.toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGrain; uniform sampler2D grain;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= 1. + ${amount.toFixed(2)} * (texture2D(grain, vGrain).r + .6 * texture2D(grain, vGrain * .13).r - .8);`);
  };
  return mat;
}
export function tileMaterial() {
  const t = canvasTexture(128, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = c * 32, y = r * 32, q = g.createLinearGradient(x, 0, x + 32, 0); q.addColorStop(0, '#777'); q.addColorStop(0.35, '#fff'); q.addColorStop(0.75, '#ddd'); q.addColorStop(1, '#666'); g.fillStyle = q; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y + 28, 32, 4); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, 32, 3); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2, vertexColors: true, roughness: 0.55 });
}
export const glowTexture = () => canvasTexture(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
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
