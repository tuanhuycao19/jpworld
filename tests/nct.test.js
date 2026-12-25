import { it, expect } from 'vitest';
import { parseNct } from '../src/lib/nct.js';
it.each([['nhaccuatui.com/abc', 'https://www.nhaccuatui.com/abc'], ['http://www.nhaccuatui.com/a?b=1', 'https://www.nhaccuatui.com/a?b=1'], [' https://m.nhaccuatui.com ', 'https://www.nhaccuatui.com/']])('nhận %s', (a, b) => expect(parseNct(a)).toBe(b));
it.each(['', 'bài hát', 'https://example.com', 'https://nhaccuatui.com.evil.com/', 'https://evilnhaccuatui.com', 'javascript:alert(1)', 'https://nhaccuatui.com@evil.com/', 'data:text/html,x'])('từ chối %s', (a) => expect(parseNct(a)).toBe(null));
