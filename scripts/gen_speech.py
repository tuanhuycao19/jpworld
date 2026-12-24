"""Tạo public/audio/*.mp3 từ speech.json bằng Open JTalk (giọng Mei).
Cài: pip install pyopenjtalk-plus lameenc numpy
Chạy: npm run speech:list && python scripts/gen_speech.py [--force]
Script cũng đối chiếu cách đọc kanji của bộ đọc với kana trong dữ liệu."""
import json, os, re, sys, unicodedata
from concurrent.futures import ProcessPoolExecutor
import numpy as np, pyopenjtalk, lameenc

OUT = "public/audio"
TONE = {"f": 0.0, "m": -5.5, "c": 3.0}
VOWEL = {**{c: "ア" for c in "アカサタナハマヤラワガザダバパャァ"}, **{c: "イ" for c in "イキシチニヒミリギジビピィ"},
         **{c: "ウ" for c in "ウクスツヌフムユルグズブプュ"}, **{c: "エ" for c in "エケセテネヘメレゲゼデベペェ"},
         **{c: "オ" for c in "オコソトノホモヨロヲゴゾドボポョォ"}}

def norm(s):
    s = "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in unicodedata.normalize("NFKC", s))
    s = re.sub(r"[^ァ-ヶー]", "", s).replace("ヲ", "オ")
    out = ""
    for c in s:  # quy trường âm về một dạng: エイ/エー, オウ/オー
        v = VOWEL.get(out[-1]) if out else None
        if c == "ー" and v: c = {"エ": "イ", "オ": "ウ"}.get(v, v)
        out += c
    return out

def wa(jp):  # trợ từ は đọc là ワ
    return re.sub(r"は(?=[\s。、？！]|$)", "わ", jp)

def make(x):
    path = f"{OUT}/{x['key']}.mp3"
    if not os.path.exists(path) or "--force" in sys.argv:
        wav, sr = pyopenjtalk.tts(x["k"], speed=0.88, half_tone=TONE[x["v"]])
        wav = wav / max(1, np.abs(wav).max()) * 29000
        wav = np.convolve(wav, np.ones(2) / 2, "same")[::2].astype(np.int16)
        e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(sr // 2); e.set_channels(1); e.set_quality(2); e.silence()
        with open(path, "wb") as f: f.write(e.encode(wav.tobytes()) + e.flush())
    got, want = norm(pyopenjtalk.g2p(x["k"], kana=True)), norm(wa(x["jp"]))
    return None if got == want else f"{x['k']}\n   đọc: {got}\n   kana: {want}"

if __name__ == "__main__":
    items = json.load(open("speech.json", encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    keep = {f"{x['key']}.mp3" for x in items}
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in keep: os.remove(f"{OUT}/{f}")
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 1)) as p:
        bad = [b for b in p.map(make, items, chunksize=8) if b]
    print(f"{len(items)} file, {len(bad)} cách đọc khác kana"); print("\n".join(bad))
