// Khóa ổn định cho từng câu đọc, dùng chung giữa trình tạo audio và game.
export function speechKey(text, voice = 'f') {
  let a = 0x811c9dc5, b = 0x1000193;
  for (const c of `${voice}|${text}`) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 0x01000193) >>> 0; b = Math.imul(b ^ n, 0x5bd1e995) >>> 0; }
  return a.toString(36) + b.toString(36);
}
