const base = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo', ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
};
const small = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ぃ: 'i', ぇ: 'e', ぁ: 'a', ぉ: 'o' };
const punct = { '。': '. ', '、': ', ', '？': '? ', '！': '! ', '～': '~', '…': '… ', '・': ' · ', '＿': '__' };
const toHira = (t) => t.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

function kana(t) {
  let out = '', dbl = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i], nx = t[i + 1];
    if (c === 'っ') { dbl = true; continue; }
    if (c === 'ー') { out += out.at(-1) ?? ''; continue; }
    let r = base[c];
    if (r === undefined) { out += punct[c] ?? c; continue; }
    if (small[nx]) {
      const v = small[nx];
      r = v[0] === 'y' ? (/^(shi|chi|ji)$/.test(r) ? r.slice(0, -1) + v[1] : r.slice(0, -1) + v) : r.slice(0, -1) + v;
      i++;
    }
    if (c === 'ん' && nx && /^[aiueoy]/.test(base[nx] ?? '')) r = "n'";
    if (dbl) { r = (r.startsWith('ch') ? 't' : r[0]) + r; dbl = false; }
    out += r;
  }
  return out;
}

// Trong văn bản của game, trợ từ は luôn đứng ngay trước khoảng trắng, dấu câu hoặc cuối từ.
export function romaji(text) {
  // Tách です, から và các trợ từ dính liền để romaji dễ đọc
  const spaced = toHira(text).replace(/(?<=[^\s。、？！…～])(です|から(?=\s))/g, ' $1').replace(/(?<=[^\s。、？！…～]{2})([のも])(?=\s)/g, ' $1');
  return spaced.split(/\s+/).map((tok) => tok.split(/(?<=[。、？！…])/).map((p) => {
    if (p === 'は') return 'wa';
    if (/^こん(にち|ばん)は/.test(p)) return kana(p).replace(/ha(\W*)$/, 'wa$1');
    const m = p.match(/^(.+)は([。、？！]*)$/);
    return m ? `${kana(m[1])} wa${kana(m[2])}` : kana(p);
  }).join('')).join(' ').replace(/\s+/g, ' ').trim();
}
