// Nhạc tải từ OpenGameArt theo giấy phép ghi bên dưới. Xem CREDITS.md.
const oga = (s) => `https://opengameart.org/content/${s}`;
export const TRACKS = {
  shinrin: { file: 'shinrin-yoku', title: 'Shinrin-Yoku', by: 'Patrick de Arteaga', link: 'https://patrickdearteaga.com', src: oga('shinrin-yoku'), license: 'CC BY 4.0' },
  hotsprings: { file: 'hot-springs-town', title: 'Hot Springs Town', by: 'Kistol', src: oga('hot-springs-town'), license: 'CC0' },
  kawarayu: { file: 'kawarayu', title: 'Kawarayu', by: 'Yubatake', src: oga('kawarayu'), license: 'CC BY 4.0' },
  sakura: { file: 'sakura-variation', title: 'Sakura (Variation)', by: 'WuxiaScrub', link: 'https://wuxia-scrub.itch.io/', src: oga('sakura-variation'), license: 'CC BY 4.0' },
  arukas: { file: 'arukas-bloom', title: 'Arukas Bloom', by: 'TAD', link: 'https://www.youtube.com/c/Tadon', src: oga('arukas-bloom'), license: 'CC BY 4.0' },
  discipline: { file: 'self-discipline', title: 'Self Discipline', by: 'Tsorthan Grove', src: oga('self-discipline'), license: 'CC0' },
};
export const LICENSE_URL = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.vi', CC0: 'https://creativecommons.org/publicdomain/zero/1.0/deed.vi' };
export const MOODS = { day: ['shinrin', 'hotsprings'], night: ['arukas', 'hotsprings'], shops: ['kawarayu'], shrine: ['sakura', 'discipline'], study: ['discipline', 'shinrin'] };
export function moodFor({ mode, place, time }) {
  if (mode === 'class') return 'study';
  if (place === 'park') return time === 'day' ? 'shops' : 'night';
  if (place === 'jinja') return 'shrine';
  if (place === 'mise') return 'shops';
  return time === 'day' ? 'day' : 'night';
}
