#!/usr/bin/env python3
"""Checks each clip with Whisper speech recognition and scores how close the heard text is to the line.
Usage: python qa_asr.py lines.json CLIPDIR report.json [model]
Short words are hard for ASR, so the score is a guide: low scores get listened to or regenerated.
"""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np
from faster_whisper import WhisperModel
lines_path, clip_dir, report = sys.argv[1:4]
model_name = sys.argv[4] if len(sys.argv) > 4 else 'small'
def clean(t):
    t = unicodedata.normalize('NFC', t).lower()
    t = re.sub(r"[^\w\s']", ' ', t)
    return re.sub(r'\s+', ' ', t).strip()
NUM = {'vi': {'1': 'một', '2': 'hai', '3': 'ba', '4': 'bốn', '5': 'năm', '6': 'sáu', '7': 'bảy', '8': 'tám', '9': 'chín', '10': 'mười'},
       'en': {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten'}}
m = WhisperModel(model_name, device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('QA_THREADS', '4')))
lines = json.load(open(lines_path, encoding='utf8'))
only = set(sys.argv[5].split(',')) if len(sys.argv) > 5 else None
out = json.load(open(report)) if os.path.exists(report) else {}
for i, l in enumerate(lines):
    f = os.path.join(clip_dir, l['out'])
    if not os.path.exists(f): continue
    if only is None and l['out'] in out: continue
    if only is not None and l['out'] not in only: continue
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    audio = np.frombuffer(pcm, np.float32)
    audio = np.concatenate([np.zeros(4000, np.float32), audio, np.zeros(4000, np.float32)])
    segs, info = m.transcribe(audio, language=l['lang'], beam_size=1, without_timestamps=True, vad_filter=False)
    heard = ' '.join(s.text for s in segs)
    h = ' '.join(NUM[l['lang']].get(w, w) for w in clean(heard).split())
    want = clean(l['text'])
    score = difflib.SequenceMatcher(None, want, h).ratio()
    out[l['out']] = {'text': l['text'], 'heard': heard.strip(), 'score': round(score, 3)}
    if i % 50 == 0: json.dump(out, open(report, 'w'), ensure_ascii=False, indent=0); print(i, flush=True)
json.dump(out, open(report, 'w'), ensure_ascii=False, indent=0)
bad = sorted((v['score'], k) for k, v in out.items() if v['score'] < 0.75)
print('checked', len(out), 'below 0.75:', len(bad))
