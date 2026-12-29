import os, re, unicodedata, difflib
import numpy as np
NUM = {'vi': {'1': 'một', '2': 'hai', '3': 'ba', '4': 'bốn', '5': 'năm', '6': 'sáu', '7': 'bảy', '8': 'tám', '9': 'chín', '10': 'mười'},
       'en': {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten'}}
def clean(t):
    t = unicodedata.normalize('NFC', t).lower(); t = re.sub(r"[^\w\s']", ' ', t)
    return re.sub(r'\s+', ' ', t).strip()
def score(want, heard, lang):
    h = ' '.join(NUM[lang].get(w, w) for w in clean(heard).split())
    return difflib.SequenceMatcher(None, clean(want), h).ratio()
def model(name='small'):
    from faster_whisper import WhisperModel
    return WhisperModel(name, device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('QA_THREADS', '4')))
def to16k(x, sr):
    n = int(len(x) * 16000 / sr); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)
def hear(m, a16, lang):
    a = np.concatenate([np.zeros(4000, np.float32), a16, np.zeros(4000, np.float32)])
    segs, _ = m.transcribe(a, language=lang, beam_size=1, without_timestamps=True, vad_filter=False)
    return ' '.join(s.text for s in segs).strip()
