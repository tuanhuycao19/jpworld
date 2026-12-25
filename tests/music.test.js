import { it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { TRACKS, MOODS, LICENSE_URL, moodFor } from '../src/data/music.js';
it('mỗi bản nhạc có file, giấy phép và được ghi nguồn', () => { const c = readFileSync('CREDITS.md', 'utf8'); for (const t of Object.values(TRACKS)) { expect(existsSync(`public/music/${t.file}.mp3`), t.file).toBe(true); expect(LICENSE_URL[t.license]).toBeTruthy(); expect(c).toContain(t.src); expect(c).toContain(t.by); } expect(new Set(Object.values(MOODS).flat())).toEqual(new Set(Object.keys(TRACKS))); });
it('chọn nhạc theo nơi và thời gian', () => { const f = (mode, place, time) => moodFor({ mode, place, time }); expect(f('town', null, 'day')).toBe('day'); expect(f('town', 'eki', 'night')).toBe('night'); expect(f('town', 'jinja', 'night')).toBe('shrine'); expect(f('town', 'mise', 'day')).toBe('shops'); expect(f('class', 'jinja', 'day')).toBe('study'); });
