#!/usr/bin/env python3
"""Re-makes clips that speech recognition flagged: N new takes each, keeps the take Whisper hears best
(only replaces the clip if a new take scores higher). Usage:
  python regen_best.py lines.json ref CLIPDIR qa_report.json THRESHOLD [N]
"""
import json, os, sys, subprocess, difflib, tempfile
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_voice import lowpass_decimate2, trim, level, tts_text, SR_OUT
import qa_util as Q
lines_path, ref_dir, clip_dir, report, th = sys.argv[1:6]
N = int(sys.argv[6]) if len(sys.argv) > 6 else 3
th = float(th)
lines = {l['out']: l for l in json.load(open(lines_path, encoding='utf8'))}
rep = json.load(open(report, encoding='utf8'))
todo = [k for k, v in rep.items() if v['score'] < th and k in lines]
print(len(todo), 'clips to retry', flush=True)
from vieneu import Vieneu
tts = Vieneu(); asr = Q.model()
refs = {lang: os.path.join(ref_dir, f'ref-{lang}.wav') for lang in ('vi', 'en')}
improved = 0
for i, k in enumerate(todo, 1):
    l = lines[k]; best = (rep[k]['score'], None, rep[k]['heard'])
    for t in range(N):
        wav = np.asarray(tts.infer(tts_text(l['text']), ref_audio=refs[l['lang']], temperature=0.5 + 0.15 * t), dtype=np.float64).reshape(-1)
        x = level(trim(lowpass_decimate2(wav), SR_OUT), SR_OUT).astype(np.float32)
        x16 = Q.to16k(x, SR_OUT)
        heard = Q.hear(asr, x16, l['lang'])
        sc = Q.score(l['text'], heard, l['lang'])
        if sc > best[0] + 1e-6: best = (sc, x, heard)
        if sc >= 0.999: break
    if best[1] is not None:
        sf.write(os.path.join(clip_dir, k), best[1], SR_OUT, format='MP3'); improved += 1
        rep[k] = {'text': l['text'], 'heard': best[2], 'score': round(best[0], 3), 'retried': True}
    else:
        rep[k]['retried'] = True
    if i % 10 == 0: json.dump(rep, open(report, 'w'), ensure_ascii=False, indent=0); print(i, flush=True)
json.dump(rep, open(report, 'w'), ensure_ascii=False, indent=0)
print('improved', improved, 'of', len(todo))
