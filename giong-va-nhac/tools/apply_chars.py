#!/usr/bin/env python3
"""Gives each animal's praise lines its own voice by shifting Chris's cloned voice:
higher and quicker for small animals (cat, chick, rabbit, bee), lower and slower for big ones
(dog, bear, lion, turtle). Formants shift with the pitch, like a cartoon voice, and speech stays clear.
Reads the clean clips from CLEAN_DIR and writes the shifted clips to OUT_DIR (same relative paths).
Usage: python apply_chars.py lines.json CLEAN_DIR OUT_DIR
"""
import json, os, subprocess, sys
# semitones, tempo (1 = same speed)
CHARS = {
    'cat': (6, 1.05), 'chick': (8, 1.08), 'rabbit': (5, 1.08), 'bee': (5, 1.08), 'fox': (3, 1.05),
    'penguin': (2, 1.0), 'owl': (2, 0.97), 'frog': (-2, 1.0), 'panda': (-3, 0.95), 'turtle': (-3, 0.85),
    'dog': (-4, 0.95), 'bear': (-5, 0.92), 'lion': (-6, 0.92),
}
def char_of(l):
    if l['game'] == 'counting' and l['key'].startswith('p_'): return l['key'][2:]
    if l['game'] == 'typing' and l['text'] in ('Cú cú! Bé gõ giỏi lắm đó nha!', 'Sóc Con chạy nhanh quá đi thôi!'): return 'owl'
    if l['game'] == 'vocab' and l['text'] in ('Vo ve! Bé giỏi quá đi thôi!', 'Buzz buzz! Well done, buddy!'): return 'bee'
    return None
def shift(src, dst, st, tempo):
    r = 2 ** (st / 12)
    af = f'rubberband=pitch={r:.4f}:tempo={tempo}:formant=shifted:pitchq=quality,loudnorm=I=-16:TP=-1.5:LRA=7'
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-af', af, '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', dst], check=True)
if __name__ == '__main__':
    lines_path, clean, out = sys.argv[1:4]
    n = 0
    for l in json.load(open(lines_path, encoding='utf8')):
        c = char_of(l)
        if not c: continue
        st, tempo = CHARS[c]
        shift(os.path.join(clean, l['out']), os.path.join(out, l['out']), st, tempo); n += 1
    print('shifted', n)
