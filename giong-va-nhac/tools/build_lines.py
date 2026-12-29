#!/usr/bin/env python3
"""Collects every line the four games speak and writes voice/lines.json.
Each entry: {game, lang, key, text, out}. `out` is the clip path relative to /mnt/project-files.
Text-keyed games (typing, vocab) use key = normalised text and a short hash for the file name.
Run: python3 -I voice/tools/build_lines.py /mnt/project-files
"""
import hashlib, json, os, re, subprocess, sys, unicodedata

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files'
TOOLS = os.path.dirname(os.path.abspath(__file__))

def norm(t):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', t)).strip().lower()

def hid(lang, text):
    return 'h' + hashlib.sha1((lang + '|' + norm(text)).encode()).hexdigest()[:10]

out = []
def add(game, lang, key, text, path):
    out.append({'game': game, 'lang': lang, 'key': key, 'text': text, 'out': path})

# ---- Sóc Con Bé Tí (toddler): ids from its voice-lines.json ----
tl = json.load(open(os.path.join(ROOT, 'toddler-game/voice-lines.json'), encoding='utf8'))
for ln in tl['lines']:
    for lang in ('vi', 'en'):
        if ln.get(lang):
            add('toddler', lang, ln['id'], ln[lang], f'toddler-game/assets/clips/{lang}/{ln["id"]}.mp3')

# ---- Sóc Con Đếm Quả (counting): PH table ids ----
src = open(os.path.join(ROOT, 'counting-game/index.html'), encoding='utf8').read()
m = re.search(r'const PH = (\{.*?\n\});', src, re.S)
ph = json.loads(subprocess.run(['node', '-e', 'const PH=' + m.group(1) + ';console.log(JSON.stringify(PH))'],
                                capture_output=True, text=True, check=True).stdout)
for lang, tab in ph.items():
    for k, v in tab.items():
        if v.strip():
            add('counting', lang, k, v, f'counting-game/assets/voice/{lang}/{k}.mp3')

# ---- Sóc Con Học Gõ Phím (typing, Vietnamese UI): cheers + new spoken praise ----
TYPING = json.load(open(os.path.join(TOOLS, 'typing_lines.json'), encoding='utf8'))
for t in TYPING:
    add('typing', 'vi', norm(t), t, f'typing-game/assets/voice/vi/{hid("vi", t)}.mp3')

# ---- Vườn Chữ (vocab, phone + desktop share the clips) ----
vt = json.loads(subprocess.run(['node', os.path.join(TOOLS, 'vocab_texts.js'), os.path.join(ROOT, 'vocab-game')],
                               capture_output=True, text=True, check=True).stdout)
extra = json.load(open(os.path.join(TOOLS, 'vocab_lines.json'), encoding='utf8'))
for lang in ('vi', 'en'):
    seen = set()
    for t in vt[lang] + extra[lang]:
        k = norm(t)
        if k in seen: continue
        seen.add(k)
        add('vocab', lang, k, t, f'vocab-game/assets/voice/{lang}/{hid(lang, t)}.mp3')

json.dump(out, open(os.path.join(ROOT, 'voice/lines.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(out), dict(Counter((o['game'], o['lang']) for o in out)))
