#!/usr/bin/env python3
"""Generate every game clip in Chris's cloned voice with VieNeu-TTS v3 Turbo.

Usage (cloud or PC, CPU is fine, ~10-20 min):
    pip install vieneu
    python gen_voice.py lines.json ref out
lines.json : list of {game, lang, key, text, out} (from build_lines.py)
ref/       : ref-vi.wav and ref-en.wav (cleanest 7-8 s of Chris's recordings)
out/       : clips are written to out/<entry.out> as MP3 (mono, 24 kHz), levelled and limited.
Re-running skips clips that already exist, so it can be stopped and resumed.
"""
import json, os, re, sys, time
import numpy as np
import soundfile as sf

TARGET_RMS_DB = -18.0   # speech loudness target (about -16 LUFS for speech)
CEIL = 10 ** (-1.5 / 20)  # true-ish peak ceiling -1.5 dBFS
SR_OUT = 24000

def lowpass_decimate2(x):
    n = np.arange(-48, 49)
    h = np.sinc(n / 2) / 2 * np.blackman(len(n))
    y = np.convolve(x, h / h.sum(), mode='same')
    return y[::2]

def trim(x, sr, th_db=-42, pad_a=0.06, pad_b=0.12):
    env = np.convolve(np.abs(x), np.ones(int(sr * 0.01)) / int(sr * 0.01), mode='same')
    th = max(env.max() * 10 ** (th_db / 20), 1e-4)
    idx = np.where(env > th)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(pad_a * sr)); b = min(len(x), idx[-1] + int(pad_b * sr))
    return x[a:b]

def level(x, sr):
    win = int(sr * 0.05)
    frames = x[: len(x) // win * win].reshape(-1, win) if len(x) >= win else x.reshape(1, -1)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    voiced = rms[rms > rms.max() * 0.1]
    cur = 20 * np.log10(np.sqrt((voiced ** 2).mean()) + 1e-9)
    x = x * 10 ** ((TARGET_RMS_DB - cur) / 20)
    # soft limiter: tanh knee above 0.7 of ceiling
    k = 0.7 * CEIL
    over = np.abs(x) > k
    x[over] = np.sign(x[over]) * (k + (CEIL - k) * np.tanh((np.abs(x[over]) - k) / (CEIL - k)))
    f = int(sr * 0.008)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x

def tts_text(t):
    t = t.strip()
    return t if re.search(r'[.!?…]$', t) else t + '.'

def main():
    lines_path, ref_dir, out_dir = sys.argv[1:4]
    lines = json.load(open(lines_path, encoding='utf8'))
    todo = [l for l in lines if not os.path.exists(os.path.join(out_dir, l['out']))]
    print(f'{len(lines)} clips, {len(todo)} to make', flush=True)
    if not todo: return
    from vieneu import Vieneu
    tts = Vieneu()
    refs = {lang: os.path.join(ref_dir, f'ref-{lang}.wav') for lang in ('vi', 'en')}
    t0 = time.time()
    for i, l in enumerate(todo, 1):
        dst = os.path.join(out_dir, l['out'])
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        try:
            wav = np.asarray(tts.infer(tts_text(l['text']), ref_audio=refs[l['lang']], temperature=0.6), dtype=np.float64).reshape(-1)
        except Exception as e:
            print(f'FAIL {l["out"]}: {e}', flush=True); continue
        x = level(trim(lowpass_decimate2(wav), SR_OUT), SR_OUT)
        sf.write(dst, x.astype(np.float32), SR_OUT, format='MP3')
        if i % 20 == 0 or i == len(todo):
            el = time.time() - t0
            print(f'{i}/{len(todo)}  {el/60:.1f} min, about {(len(todo)-i)*el/i/60:.1f} min left', flush=True)

if __name__ == '__main__':
    main()
