#!/usr/bin/env python3
"""Original instrumental children's music for the games, composed here from code
(so there is no third-party copyright). Rendered with FluidSynth + FluidR3_GM (MIT licence).
Only short plucked or struck notes, no long held pads. Each track loops.
Usage: python compose.py OUTDIR
"""
import os, random, subprocess, sys
import mido

OUT = sys.argv[1]
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
TPB = 480
MAJ = [0, 2, 4, 5, 7, 9, 11]

def chord_tones(key, deg):  # deg 1..7 in major key -> pitch classes of triad
    root = MAJ[(deg - 1) % 7]
    return [(key + MAJ[(deg - 1 + i) % 7] + (12 if (deg - 1 + i) >= 7 else 0)) for i in (0, 2, 4)]

class Song:
    def __init__(self, name, key, bpm, prog, bars, inst, seed, swing=0.0, drums=True, density=0.7, melody_oct=72):
        self.__dict__.update(locals()); del self.__dict__['self']

def note(track_events, ch, start, dur, pitch, vel):
    track_events.append((start, mido.Message('note_on', channel=ch, note=pitch, velocity=vel)))
    track_events.append((start + dur, mido.Message('note_off', channel=ch, note=pitch, velocity=0)))

def make(song):
    rnd = random.Random(song.seed)
    ev = []
    beat = TPB; bar = 4 * beat; e8 = beat // 2
    progs = song.prog
    # motif: rhythm pattern in 8ths for 2 bars, reused with pitch variation (A A' B A)
    def rhythm():
        pats = [[1,0,1,0,1,1,1,0], [1,1,1,0,1,0,1,0], [1,0,1,1,1,0,0,0], [1,1,0,1,1,0,1,0], [1,0,0,1,1,1,1,0]]
        return rnd.choice(pats) + rnd.choice(pats)
    motifs = [rhythm(), rhythm()]
    scale = [song.key + 60 + o + 12 * k for k in (-1, 0, 1) for o in MAJ]
    scale = sorted(set(p for p in scale if song.melody_oct - 7 <= p <= song.melody_oct + 12))
    last = min(scale, key=lambda p: abs(p - song.melody_oct))
    mel_ch, arp_ch, bass_ch, bell_ch = 0, 1, 2, 3
    for i, (ch, prog) in enumerate([(mel_ch, song.inst[0]), (arp_ch, song.inst[1]), (bass_ch, song.inst[2]), (bell_ch, song.inst[3])]):
        ev.append((0, mido.Message('program_change', channel=ch, program=prog)))
        ev.append((0, mido.Message('control_change', channel=ch, control=91, value=40)))
        ev.append((0, mido.Message('control_change', channel=ch, control=10, value=[64, 44, 64, 84][i])))
    form = ['A', 'A', 'B', 'A']
    phrase_bars = 2
    mel_cache = {}
    for b in range(song.bars):
        t0 = b * bar
        deg = progs[b % len(progs)]
        tones = chord_tones(song.key, deg)
        # bass: root on 1, fifth on 3 (short)
        root = 36 + (tones[0] % 12); root += 12 if root < 40 else 0
        note(ev, bass_ch, t0, int(beat * 0.6), root, 78)
        note(ev, bass_ch, t0 + 2 * beat, int(beat * 0.6), root + 7 if root + 7 < 60 else root - 5, 70)
        if rnd.random() < 0.5: note(ev, bass_ch, t0 + 3 * beat + e8, int(e8 * 0.8), root + 12, 55)
        # arpeggio in 8ths, short
        arp = [tones[0] + 48 - 12 * ((tones[0] + 48) > 62), None, None, None]
        pcs = sorted(t % 12 for t in tones)
        notes = sorted(set(55 + ((pc - 55) % 12) for pc in pcs))
        seq = [notes[0], notes[1], notes[2], notes[1] + 12 if notes[1] + 12 < 79 else notes[1]]
        for k in range(8):
            if rnd.random() < 0.12 and k % 2: continue
            sw = int(song.swing * e8) if k % 2 else 0
            note(ev, arp_ch, t0 + k * e8 + sw, int(e8 * 0.55), seq[k % 4], 52 + (8 if k % 2 == 0 else 0))
        # melody
        sec = form[(b // phrase_bars) % 4]
        pos = b % phrase_bars
        if song.melody_oct and not (b >= song.bars - 1):
            key_ = (sec, pos, deg)
            pat = motifs[0 if sec == 'A' else 1][pos * 8:(pos + 1) * 8]
            if key_ in mel_cache and rnd.random() < 0.7:
                mel = mel_cache[key_]
            else:
                mel = []
                cur = last
                for k in range(8):
                    if not pat[k] or rnd.random() > song.density + 0.25: mel.append(None); continue
                    strong = k % 2 == 0
                    cands = [p for p in scale if abs(p - cur) <= 5]
                    if strong:
                        ct = [p for p in cands if p % 12 in pcs] or cands
                        cur = rnd.choice(ct)
                    else:
                        cur = rnd.choice(cands)
                    mel.append(cur)
                mel_cache[key_] = mel
            for k, p in enumerate(mel):
                if p is None: continue
                sw = int(song.swing * e8) if k % 2 else 0
                note(ev, mel_ch, t0 + k * e8 + sw, int(e8 * 0.7), p, 92 if k % 2 == 0 else 80)
                last = p
        # sparkle bell on phrase ends
        if pos == phrase_bars - 1 and rnd.random() < 0.8:
            note(ev, bell_ch, t0 + 3 * beat, int(beat * 0.4), tones[0] % 12 + 84, 50)
        # last bar: resolve on tonic chord, short
        if b == song.bars - 1:
            note(ev, mel_ch, t0, beat, song.key + 72, 90)
        # drums (ch 9): soft shaker 8ths, woodblock backbeat, light kick
        if song.drums:
            for k in range(8):
                note(ev, 9, t0 + k * e8 + (int(song.swing * e8) if k % 2 else 0), 60, 70, 34 if k % 2 else 44)
            note(ev, 9, t0, 100, 36, 60); note(ev, 9, t0 + 2 * beat, 100, 36, 50)
            note(ev, 9, t0 + beat, 80, 76, 46); note(ev, 9, t0 + 3 * beat, 80, 77, 46)
    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(song.bpm)))
    ev.sort(key=lambda x: (x[0], x[1].type == 'note_on'))
    now = 0
    for t, m in ev:
        tr.append(m.copy(time=t - now)); now = t
    total = song.bars * bar
    tr.append(mido.MetaMessage('end_of_track', time=max(0, total - now)))
    return mid, song.bars * 4 * 60.0 / song.bpm

def jingle(name, key, seed, inst=(8, 13, 45, 9)):
    """Short reward fanfare (about 4 s), plucked."""
    ev = []; beat = TPB; e8 = beat // 2
    ev += [(0, mido.Message('program_change', channel=c, program=p)) for c, p in zip(range(4), inst)]
    ev += [(0, mido.Message('control_change', channel=c, control=91, value=45)) for c in range(4)]
    up = [0, 4, 7, 12, 16, 19, 24]
    for i, iv in enumerate(up):
        note(ev, 0, i * e8, int(e8 * 0.8), 60 + key + iv, 90)
        note(ev, 1, i * e8, int(e8 * 0.6), 72 + key + iv, 70)
    t = len(up) * e8
    for iv in (0, 4, 7, 12):
        note(ev, 2, t, int(beat * 0.5), 48 + key + iv, 70)
        note(ev, 3, t, int(beat * 6 // 5), 84 + key + iv, 60)
    note(ev, 0, t + beat, int(beat * 0.5), 67 + key, 85); note(ev, 0, t + beat * 3 // 2, beat, 72 + key, 95)
    for k in range(3): note(ev, 9, t + k * e8, 60, 81, 40)
    mid = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(120)))
    ev.sort(key=lambda x: (x[0], x[1].type == 'note_on')); now = 0
    for tt, m in ev: tr.append(m.copy(time=tt - now)); now = tt
    tr.append(mido.MetaMessage('end_of_track', time=beat * 3))
    return mid

def render(mid, base, loop_len=None):
    os.makedirs(OUT, exist_ok=True)
    mpath = os.path.join(OUT, base + '.mid'); mid.save(mpath)
    raw = os.path.join(OUT, base + '.raw.wav')
    subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-r', '44100', '-F', raw, SF2, mpath], check=True, capture_output=True)
    dst = os.path.join(OUT, base + '.mp3')
    if loop_len:
        # wrap the reverb tail back onto the start so the loop has no click or gap in sound
        af = (f"[0:a]atrim=0:{loop_len:.3f},asetpts=N/SR/TB[a];[0:a]atrim={loop_len:.3f},asetpts=N/SR/TB[t];"
              f"[a][t]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-20:TP=-2:LRA=9[o]")
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-filter_complex', af, '-map', '[o]',
                        '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '80k', dst], check=True)
    else:
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af',
                        'silenceremove=stop_periods=1:stop_threshold=-55dB:stop_duration=0.3,loudnorm=I=-18:TP=-2',
                        '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '80k', dst], check=True)
    os.remove(raw)
    return dst

# instruments: (melody, arpeggio, bass, bell) GM program numbers (0-based)
SONGS = [
    Song('vuon-sang',     key=0, bpm=100, prog=[1, 5, 6, 4], bars=32, inst=(12, 24, 45, 9),  seed=11, swing=0.0),   # marimba, nylon guitar, pizz, glock
    Song('nhay-nhot',     key=7, bpm=116, prog=[1, 4, 5, 1, 6, 4, 2, 5], bars=32, inst=(13, 12, 45, 8), seed=23, swing=0.18),  # xylophone
    Song('di-dao',        key=5, bpm=104, prog=[1, 6, 2, 5], bars=32, inst=(108, 24, 32, 10), seed=37, swing=0.1),  # kalimba
    Song('hop-nhac-nho',  key=2, bpm=88,  prog=[1, 4, 1, 5], bars=24, inst=(10, 46, 45, 9), seed=41, drums=False, density=0.55),  # music box, harp
    Song('tau-hoa-nho',   key=9 - 12 + 12, bpm=124, prog=[1, 4, 5, 1], bars=32, inst=(114, 12, 45, 9), seed=53, swing=0.0),  # steel drums
    Song('chu-ong-vui',   key=4, bpm=108, prog=[1, 5, 4, 5], bars=32, inst=(12, 13, 45, 8), seed=67, swing=0.12),
]

if __name__ == '__main__':
    for s in SONGS:
        mid, L = make(s)
        print(render(mid, s.name, loop_len=L), round(L, 1), 's')
    print(render(jingle('hoan-ho', 0, 1), 'hoan-ho'))
    print(render(jingle('tuyet-voi', 7, 2, inst=(13, 9, 45, 10)), 'tuyet-voi'))
