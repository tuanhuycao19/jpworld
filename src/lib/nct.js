export const NCT_HOME = 'https://www.nhaccuatui.com/';
// Chỉ nhận địa chỉ thuộc nhaccuatui.com, luôn mở bằng https. Trả về null nếu không hợp lệ.
export function parseNct(text) {
  const t = text.trim(); if (!t) return null;
  let u; try { u = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) ? t : `https://${t}`); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.port || !/^(www\.|m\.)?nhaccuatui\.com$/i.test(u.hostname)) return null;
  return NCT_HOME.slice(0, -1) + u.pathname + u.search + u.hash;
}
