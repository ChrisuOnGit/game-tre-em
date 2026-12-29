// Vườn Chữ – âm thanh: nhạc nền tự tạo, hiệu ứng, âm thanh thiên nhiên, các kênh âm lượng.
// Nhạc do code tự sinh (Web Audio), không dùng bài hát có sẵn. Mọi nốt đều ngắn (gảy, búng),
// không có nốt ngân dài.
{
  const VC = window.VC;
  const DEF = { master: 0.8, music: 0.45, fx: 0.8, voice: 1, amb: 0.35, mute: false };
  VC.audioDefaults = DEF;
  const A = () => Object.assign({}, DEF, VC.me().audio || {});
  let ctx = null, bus = {}, noiseBuf = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    const m = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); m.connect(comp).connect(ctx.destination); bus.master = m;
    for (const k of ['music', 'fx', 'amb', 'voice']) { bus[k] = ctx.createGain(); bus[k].connect(m); }
    bus.duck = ctx.createGain(); bus.duck.connect(bus.music); // nhạc đi qua duck để nhỏ dần khi tạm dừng
    if (window.VP) { window.VP.attach(ctx, bus.voice, bus.duck); const l = VC.me().lang === 'en' ? 'en' : 'vi'; window.VP.preload(l); }
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    VC.applyAudio(); return true;
  }
  VC.applyAudio = () => {
    if (!ctx) return; const a = A(); const t = ctx.currentTime;
    bus.master.gain.setTargetAtTime(a.mute ? 0 : a.master, t, 0.05);
    bus.music.gain.setTargetAtTime(a.music, t, 0.05); bus.fx.gain.setTargetAtTime(a.fx, t, 0.05); bus.amb.gain.setTargetAtTime(a.amb, t, 0.05); bus.voice.gain.setTargetAtTime(Math.min(1, a.voice * 1.1), t, 0.05);
  };
  VC.voiceVolume = () => { const a = A(); return a.mute ? 0 : Math.min(1, a.master * a.voice * 1.1); };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // Nốt gảy ngắn: lên nhanh, tắt dần trong tối đa ~0.35 giây
  function pluck(out, t, midi, { vol = 0.2, dur = 0.25, type = 'triangle', cut = 2600 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = mtof(midi); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(300, cut / 4), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.35));
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + Math.min(dur, 0.35) + 0.02);
  }
  function noise(out, t, { vol = 0.05, dur = 0.04, hp = 6000 } = {}) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.01);
  }
  function kick(out, t, vol = 0.25) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g).connect(out); o.start(t); o.stop(t + 0.18);
  }

  // ---------- Hiệu ứng ----------
  const FX = { ok: [[76, 0], [83, 0.09]], bad: [[52, 0], [49, 0.12]], win: [[72, 0], [76, 0.1], [79, 0.2], [84, 0.3], [88, 0.42]], tap: [[79, 0]], grow: [[67, 0], [72, 0.1], [76, 0.2]], streak: [[79, 0], [83, 0.07], [86, 0.14], [91, 0.21]] };
  VC.fx = (kind) => {
    if (!ensure()) return; const t = ctx.currentTime + 0.01; const n = FX[kind] || FX.tap;
    n.forEach(([m, d]) => pluck(bus.fx, t + d, m, { vol: kind === 'tap' ? 0.06 : kind === 'bad' ? 0.12 : 0.18, dur: kind === 'bad' ? 0.22 : 0.3, type: kind === 'bad' ? 'square' : 'triangle', cut: kind === 'bad' ? 900 : 4000 }));
  };

  // ---------- Nhạc nền ----------
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11] };
  // Các bài: tông, điệu thức, nhịp, vòng hợp âm (bậc), kiểu nhịp
  const SONGS = {
    home: [
      { root: 60, sc: 'major', bpm: 96, prog: [0, 5, 3, 4], feel: 'sway' },
      { root: 65, sc: 'lyd', bpm: 92, prog: [0, 1, 4, 0], feel: 'sway' },
      { root: 62, sc: 'mixo', bpm: 100, prog: [0, 6, 3, 0], feel: 'bounce' }
    ],
    lesson: [
      { root: 67, sc: 'major', bpm: 104, prog: [0, 3, 4, 0, 5, 3, 1, 4], feel: 'bounce' },
      { root: 62, sc: 'dorian', bpm: 100, prog: [0, 3, 0, 4], feel: 'skip' },
      { root: 64, sc: 'major', bpm: 108, prog: [0, 4, 5, 3], feel: 'bounce' },
      { root: 60, sc: 'mixo', bpm: 102, prog: [0, 6, 3, 4], feel: 'skip' },
      { root: 69, sc: 'major', bpm: 98, prog: [3, 4, 0, 5], feel: 'sway' }
    ],
    game: [
      { root: 65, sc: 'major', bpm: 112, prog: [0, 4, 5, 3], feel: 'skip' },
      { root: 63, sc: 'mixo', bpm: 110, prog: [0, 6, 0, 4], feel: 'bounce' }
    ]
  };
  const M = { on: false, theme: 'home', song: null, bar: 0, step: 0, next: 0, timer: 0, level: 1, motif: null, lastNote: 0, songBars: 0, lastSongIdx: -1, idleAt: 0, ducked: false };
  const deg = (s, d, oct = 0) => { const sc = SCALES[s.sc]; const n = ((d % 7) + 7) % 7; return s.root + sc[n] + 12 * (Math.floor(d / 7) + oct); };
  function newMotif() {
    // mẫu 16 ô (nốt móc kép); null là nghỉ. Độ dài tối đa của mỗi nốt vẫn ngắn.
    const rhythms = [[1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0], [1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0], [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0]];
    const r = rhythms[Math.floor(Math.random() * rhythms.length)]; let d = 2 + Math.floor(Math.random() * 3);
    return r.map((on) => { if (!on) return null; d += [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]; d = Math.max(0, Math.min(9, d)); return d; });
  }
  function pickSong() {
    const list = SONGS[M.theme] || SONGS.home; let i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === M.lastSongIdx);
    M.lastSongIdx = i; M.song = list[i]; M.bar = 0; M.songBars = 0; M.motif = newMotif();
  }
  function playStep(t) {
    const s = M.song, step = M.step % 16, spb = 60 / s.bpm / 4; const chordDeg = s.prog[M.bar % s.prog.length];
    const swing = s.feel === 'skip' && step % 2 === 1 ? spb * 0.25 : 0; const tt = t + swing; const L = M.level; const out = bus.duck;
    // Hợp âm gảy (không ngân): búng 3 nốt rải rất nhanh
    const chordSteps = s.feel === 'sway' ? [0, 6, 8, 14] : [0, 4, 8, 12];
    if (chordSteps.includes(step)) [0, 2, 4].forEach((k, i) => pluck(out, tt + i * 0.012, deg(s, chordDeg + k), { vol: 0.07, dur: 0.28, type: 'triangle', cut: 1800 }));
    // Bass ngắn
    if (step === 0 || step === 8 || (s.feel === 'bounce' && step === 11)) pluck(out, tt, deg(s, chordDeg, -2), { vol: 0.16, dur: 0.22, type: 'sine', cut: 900 });
    // Giai điệu: mẫu đổi nhẹ mỗi 2 ô nhịp, đổi hẳn khi sang đoạn mới
    const m = M.motif[step];
    if (m !== null && m !== undefined && L >= 0) { const shift = (M.bar % 2) * (chordDeg % 3 === 0 ? 2 : 1); pluck(out, tt, deg(s, m + shift + chordDeg % 2, 1), { vol: 0.09, dur: 0.2, type: 'square', cut: 2200 }); }
    if (L >= 1 && step % 2 === 0 && step % 4 !== 0) pluck(out, tt, deg(s, chordDeg + [0, 2, 4, 7][(step / 2) % 4], 1), { vol: 0.035, dur: 0.14, type: 'triangle', cut: 3000 });
    if (L >= 2) { if (step % 4 === 2) noise(out, tt, { vol: 0.03 }); if (step === 0 || step === 8) kick(out, tt, 0.18); }
    if (L >= 3 && step === 14 && Math.random() < 0.6) pluck(out, tt, deg(s, chordDeg + 7, 2), { vol: 0.05, dur: 0.3, type: 'sine', cut: 6000 });
    M.step++;
    if (M.step % 16 === 0) {
      M.bar++; M.songBars++;
      if (M.bar % 8 === 0) M.motif = Math.random() < 0.5 ? newMotif() : M.motif.map((x) => (x === null ? null : Math.max(0, Math.min(9, x + (Math.random() < 0.5 ? 1 : -1)))));
      if (M.songBars >= 24) pickSong(); // đổi sang bài khác sau khoảng 24 ô nhịp
    }
  }
  function loop() {
    if (!M.on || !ctx) return;
    const ahead = ctx.currentTime + 0.18;
    while (M.next < ahead) { playStep(M.next); M.next += 60 / M.song.bpm / 4; }
    // Lâu không chạm thì nhạc nhỏ dần
    const idle = Date.now() - M.idleAt > 25000; // (bản nhạc có sẵn nhỏ dần ở hàm watchIdle bên dưới) if (idle !== M.ducked) { M.ducked = idle; bus.duck.gain.setTargetAtTime(idle ? 0.25 : 1, ctx.currentTime, 0.6); }
  }
  // Bản nhạc có sẵn (nhạc không lời tự sáng tác cho game, trong assets/music); "Nhạc tự tạo" là nhạc do code sinh như trước
  const TRACKS = { home: ['hop-nhac-nho'], lesson: ['di-dao', 'tau-hoa-nho'], game: ['nhay-nhot'] };
  const useTrack = () => VC.me().musicMode !== 'gen' && window.VP && window.VP.musicNames().length > 0;
  setInterval(() => { if (!ctx || !useTrack()) return; const idle = Date.now() - M.idleAt > 25000; if (idle !== M.ducked) { M.ducked = idle; bus.duck.gain.setTargetAtTime(idle ? 0.25 : 1, ctx.currentTime, 0.6); } }, 1000);
  VC.music = {
    play(theme) {
      if (!ensure()) return; M.idleAt = Date.now();
      if (useTrack()) {
        M.on = false; clearInterval(M.timer); M.theme = theme;
        const list = (TRACKS[theme] || TRACKS.home).filter((n) => window.VP.hasMusic(n));
        const cur = window.VP.musicPlaying();
        if (!list.includes(cur)) window.VP.playMusic(list.length ? list[Math.floor(Math.random() * list.length)] : window.VP.musicNames()[0]);
        bus.duck.gain.setTargetAtTime(1, ctx.currentTime, 0.2);
        return;
      }
      if (window.VP) window.VP.stopMusic();
      if (M.on && M.theme === theme) return;
      M.theme = theme; pickSong(); M.step = 0; M.next = ctx.currentTime + 0.1;
      if (!M.on) { M.on = true; clearInterval(M.timer); M.timer = setInterval(loop, 40); }
      bus.duck.gain.setTargetAtTime(1, ctx.currentTime, 0.2);
    },
    stop() { M.on = false; clearInterval(M.timer); if (window.VP) window.VP.stopMusic(); },
    restart() { const th = M.theme || 'home'; M.on = false; clearInterval(M.timer); if (window.VP) window.VP.stopMusic(); M.theme = null; VC.music.play(th); },
    level(n) { M.level = Math.max(0, Math.min(3, n)); },
    pause(p) { if (ctx) bus.duck.gain.setTargetAtTime(p ? 0.2 : 1, ctx.currentTime, 0.3); },
    touch() { M.idleAt = Date.now(); }
  };

  // ---------- Âm thanh thiên nhiên ----------
  let amb = { on: false, wind: null, timer: 0, season: 'xuan' };
  function chirp(t) {
    const o = ctx.createOscillator(), g = ctx.createGain(); const f0 = 2400 + Math.random() * 1600;
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (1.2 + Math.random() * 0.5), t + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(bus.amb); o.start(t); o.stop(t + 0.15);
  }
  VC.ambience = {
    start(season) {
      if (!ensure()) return; amb.season = season;
      if (!amb.wind) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.7; g.gain.value = 0.025;
        lfo.frequency.value = 0.07; lg.gain.value = 250; lfo.connect(lg).connect(f.frequency); lfo.start();
        s.connect(f).connect(g).connect(bus.amb); s.start(); amb.wind = { g };
      }
      amb.wind.g.gain.setTargetAtTime(season === 'dong' ? 0.05 : 0.02, ctx.currentTime, 1);
      if (!amb.on) {
        amb.on = true; const tick = () => {
          if (!amb.on) return;
          if (amb.season !== 'dong' && Math.random() < 0.7) { const t = ctx.currentTime + 0.05; chirp(t); if (Math.random() < 0.6) chirp(t + 0.18); }
          amb.timer = setTimeout(tick, 4000 + Math.random() * 6000);
        }; tick();
      }
    }
  };
  // Mở khoá âm thanh ở lần chạm đầu tiên
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { M.idleAt = Date.now(); ensure(); }, { passive: true }));
}
