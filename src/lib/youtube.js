// Nhận link hoặc mã video YouTube, trả về { id, list, start } hoặc null nếu không hợp lệ.
const ID = /^[\w-]{11}$/, LIST = /^[\w-]{10,64}$/;
export function parseYouTube(text) {
  const t = text.trim(); if (ID.test(t)) return { id: t, list: null, start: 0 };
  let u; try { u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, ''), path = u.pathname.split('/').filter(Boolean); let id = null;
  if (host === 'youtu.be') id = path[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = ['shorts', 'live', 'embed', 'v'].includes(path[0]) ? path[1] : u.searchParams.get('v');
  else return null;
  id = ID.test(id ?? '') ? id : null; const l = u.searchParams.get('list'), list = LIST.test(l ?? '') ? l : null; if (!id && !list) return null;
  const m = (u.searchParams.get('t') ?? u.searchParams.get('start') ?? '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/), start = m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  return { id, list, start };
}
export const HOSTS = ['https://www.youtube.com', 'https://www.youtube-nocookie.com'];
export const watchUrl = ({ id, list, start }) => (id ? `https://www.youtube.com/watch?v=${id}${list ? `&list=${list}` : ''}${start ? `&t=${start}s` : ''}` : `https://www.youtube.com/playlist?list=${list}`);
// Chủ video chặn nhúng (101, 150) hoặc video không còn (100), link sai (2): đổi máy chủ cũng vô ích
export const canRetry = (code) => ![2, 100, 101, 150].includes(code);
export function embedUrl({ id, list, start }, origin, host = HOSTS[0]) {
  const q = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, hl: 'vi', cc_load_policy: 1, cc_lang_pref: 'ja', origin });
  if (list) q.set('list', list); if (start) q.set('start', start);
  return `${host}/embed/${id ?? 'videoseries'}?${q}`;
}
export const embedError = (code) => ({ 2: 'Link video không hợp lệ.', 5: 'Trình phát gặp lỗi với video này.', 100: 'Video đã bị xóa hoặc đặt riêng tư.', 101: 'Chủ video không cho phát ngoài YouTube. Hãy chọn video khác hoặc bấm “Mở trên YouTube”.', 150: 'Chủ video không cho phát ngoài YouTube. Hãy chọn video khác hoặc bấm “Mở trên YouTube”.', 153: 'YouTube không nhận ra trang này. Thử tắt tiện ích chặn theo dõi rồi tải lại trang.' })[code] ?? 'Không phát được video này. Bấm “Mở trên YouTube” để xem.';
