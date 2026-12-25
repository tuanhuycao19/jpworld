import { describe, it, expect } from 'vitest';
import { parseYouTube, embedUrl, watchUrl, canRetry, HOSTS } from '../src/lib/youtube.js';
const id = 'abcDEF12_-3';
describe('link YouTube', () => {
  it.each([id, `https://www.youtube.com/watch?v=${id}`, `youtube.com/watch?feature=x&v=${id}`, `https://youtu.be/${id}?si=abc`, `https://m.youtube.com/shorts/${id}`, `https://www.youtube.com/live/${id}`, `https://www.youtube.com/embed/${id}`, `  https://music.youtube.com/watch?v=${id} `])('nhận %s', (t) => expect(parseYouTube(t).id).toBe(id));
  it.each(['', 'xin chào', 'https://example.com/watch?v=' + id, 'https://youtube.com.evil.com/watch?v=' + id, 'https://youtu.be/ngan', 'javascript:alert(1)', 'https://www.youtube.com/'])('từ chối %s', (t) => expect(parseYouTube(t)).toBe(null));
  it('mở trên YouTube và thử lại', () => { expect(watchUrl({ id, list: null, start: 90 })).toBe(`https://www.youtube.com/watch?v=${id}&t=90s`); expect(embedUrl({ id }, 'https://a.b', HOSTS[1])).toContain('youtube-nocookie.com/embed/'); expect([150, 101, 100, 2, 153, 5].map(canRetry)).toEqual([false, false, false, false, true, true]); });
  it('mốc thời gian và danh sách phát', () => { expect(parseYouTube(`https://youtu.be/${id}?t=1m30s`).start).toBe(90); expect(parseYouTube(`https://youtu.be/${id}?t=45`).start).toBe(45); const l = parseYouTube('https://www.youtube.com/playlist?list=PL1234567890ab'); expect(l.id).toBe(null); expect(embedUrl(l, 'https://a.b')).toContain('/embed/videoseries?'); });
});
