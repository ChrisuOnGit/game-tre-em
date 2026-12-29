/* Voice pack: plays the bundled clips (Chris's cloned voice) and background music.
   Clips are listed in assets/voice/index.js, which sets window.VOICE_PACK:
     { ext: 'mp3', base: 'assets/voice/', vi: { '<text, lower case>': '<file id>' }, en: {...},
       music: { '<name>': 'assets/music/<file>.mp3' } }
   Playback uses Web Audio when the page can fetch files (artifact, web server) and falls back to an
   <audio> element when it cannot (a file opened straight from the computer).
   VP.play(lang, text) resolves true when a clip played, false when there is none (the game then
   uses its own fallback).
   A game with many clips can ship them bundled: VOICE_PACK.bundle = { vi: 'assets/voice/vi.js', ... };
   each bundle sets window.VOICE_DATA[lang] = { '<file id>': '<mp3 as base64>' } and is loaded on first use. */
(function () {
  'use strict';
  const VP = (window.VP = window.VP || {});
  const norm = (s) => String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
  const pack = () => window.VOICE_PACK || null;
  const clamp01 = (v) => Math.max(0, Math.min(1, +v || 0));
  let ctx = null, voiceOut = null, musicOut = null, canFetch = !/^file:/i.test(location.protocol);
  let voiceVol = () => 1, musicVol = () => 1;
  VP.norm = norm;
  VP.attach = (audioCtx, voiceNode, musicNode) => { ctx = audioCtx; voiceOut = voiceNode || null; musicOut = musicNode || null; };
  VP.setVolumes = (voiceFn, musicFn) => { if (voiceFn) voiceVol = voiceFn; if (musicFn) musicVol = musicFn; };
  VP.fileFor = (lang, text) => { const p = pack(); const f = p && p[lang] && p[lang][norm(text)]; return f ? (p.base || 'assets/voice/') + lang + '/' + f + '.' + (p.ext || 'mp3') : null; };
  VP.has = (lang, text) => !!VP.fileFor(lang, text);
  const idFor = (lang, text) => { const p = pack(); return p && p[lang] ? p[lang][norm(text)] : null; };
  const bundled = (lang) => { const p = pack(); return !!(p && p.bundle && p.bundle[lang]); };
  const bundleLoads = {};
  function loadBundle(lang) {
    window.VOICE_DATA = window.VOICE_DATA || {};
    if (window.VOICE_DATA[lang]) return Promise.resolve(true);
    if (bundleLoads[lang]) return bundleLoads[lang];
    bundleLoads[lang] = new Promise((res) => {
      try {
        const sc = document.createElement('script'); sc.src = pack().bundle[lang];
        const to = setTimeout(() => { bundleLoads[lang] = null; res(false); }, 20000);
        sc.onload = () => { clearTimeout(to); res(!!window.VOICE_DATA[lang]); }; sc.onerror = () => { clearTimeout(to); bundleLoads[lang] = null; res(false); };
        document.head.appendChild(sc);
      } catch (e) { bundleLoads[lang] = null; res(false); }
    });
    return bundleLoads[lang];
  }
  const b64ToBuf = (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  // a clip as { buf } (decoded, Web Audio) or { src } (for an <audio> element), or null
  async function getClip(lang, text) {
    const url = VP.fileFor(lang, text); if (!url) return null;
    if (!bundled(lang)) { const buf = await getBuf(url); return buf ? { buf } : { src: url }; }
    if (!(await loadBundle(lang))) return null;
    const id = idFor(lang, text), b64 = window.VOICE_DATA[lang][id];
    if (!b64) return null;
    const key = 'b:' + lang + ':' + id;
    if (ctx) {
      if (!bufCache.has(key)) { const pr = decode(b64ToBuf(b64)).catch(() => null); bufCache.set(key, pr); }
      const buf = await bufCache.get(key); if (buf) return { buf };
    }
    return { src: 'data:audio/mpeg;base64,' + b64 };
  }
  VP.count = (lang) => { const p = pack(); return p && p[lang] ? Object.keys(p[lang]).length : 0; };

  const bufCache = new Map();
  function decode(ab) {
    return new Promise((res, rej) => { try { const pr = ctx.decodeAudioData(ab, res, rej); if (pr && pr.then) pr.then(res, rej); } catch (e) { rej(e); } });
  }
  function getBuf(url) {
    if (!ctx || !canFetch || typeof fetch !== 'function') return Promise.resolve(null);
    if (bufCache.has(url)) return bufCache.get(url);
    const pr = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).then((ab) => (ab ? decode(ab) : null)).catch(() => null);
    bufCache.set(url, pr);
    pr.then((b) => { if (!b) bufCache.delete(url); });
    return pr;
  }
  VP.preload = (lang, texts) => { if (bundled(lang)) { loadBundle(lang); return; } (texts || []).forEach((t) => { const u = VP.fileFor(lang, t); if (u) getBuf(u); }); };

  // ---- one voice clip at a time ----
  let cur = null, tok = 0;
  VP.stop = () => {
    tok++;
    if (cur) { try { cur.stop ? cur.stop() : cur.pause(); } catch (e) { /* already stopped */ } cur = null; }
  };
  VP.speaking = () => !!cur;
  VP.play = (lang, text) => new Promise(async (res) => {
    const url = VP.fileFor(lang, text);
    if (!url) return res(false);
    VP.stop(); const my = tok;
    const vol = clamp01(voiceVol());
    if (vol < 0.01) return res(true);
    let done = false, to = 0;
    const fin = (ok) => { if (done) return; done = true; clearTimeout(to); if (my === tok) cur = null; res(ok); };
    const clip = await getClip(lang, text);
    if (my !== tok) return fin(true);
    if (!clip) return fin(false);
    const buf = clip.buf;
    if (buf && ctx) {
      try {
        if (ctx.state === 'suspended') ctx.resume();
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf; g.gain.value = voiceOut ? 1 : vol; s.connect(g); g.connect(voiceOut || ctx.destination);
        s.onended = () => fin(true); to = setTimeout(() => fin(true), (buf.duration + 0.5) * 1000);
        cur = s; s.start(); return;
      } catch (e) { /* fall back to <audio> */ }
    }
    try {
      const a = new Audio(clip.src || url); a.volume = vol; cur = a;
      a.onended = () => fin(true); a.onerror = () => fin(false);
      to = setTimeout(() => fin(true), 9000);
      const p = a.play(); if (p && p.catch) p.catch(() => fin(false));
    } catch (e) { fin(false); }
  });
  // play several texts one after another; returns false if any is missing (nothing is played then)
  VP.playSeq = async (lang, texts) => {
    if (!texts.every((t) => VP.has(lang, t))) return false;
    for (const t of texts) { const my = tok; await VP.play(lang, t); if (tok !== my + 1) return true; }
    return true;
  };

  // ---- background music (looping track) ----
  const M = { name: null, src: null, el: null, gain: null, duck: 1 };
  VP.musicNames = () => { const p = pack(); return p && p.music ? Object.keys(p.music) : []; };
  VP.hasMusic = (name) => { const p = pack(); return !!(p && p.music && p.music[name]); };
  VP.musicPlaying = () => M.name;
  VP.stopMusic = () => {
    if (M.src) { try { M.src.stop(); } catch (e) { /* stopped */ } }
    if (M.el) { try { M.el.pause(); } catch (e) { /* stopped */ } }
    M.src = M.el = M.gain = null; M.name = null;
  };
  const mVol = () => clamp01(musicVol()) * M.duck;
  VP.updateMusicVolume = () => {
    if (M.gain && ctx) M.gain.gain.setTargetAtTime(musicOut ? M.duck : mVol(), ctx.currentTime, 0.1);
    if (M.el) M.el.volume = clamp01(mVol());
  };
  VP.duckMusic = (on) => { M.duck = on ? 0.3 : 1; VP.updateMusicVolume(); };
  VP.playMusic = async (name) => {
    if (M.name === name) return true;
    VP.stopMusic();
    const p = pack(); const url = p && p.music && p.music[name];
    if (!url) return false;
    M.name = name;
    const buf = await getBuf(url);
    if (M.name !== name) return true;
    if (buf && ctx) {
      try {
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = buf; s.loop = true; g.gain.value = musicOut ? M.duck : mVol();
        s.connect(g); g.connect(musicOut || ctx.destination); s.start();
        M.src = s; M.gain = g; return true;
      } catch (e) { /* fall back */ }
    }
    try {
      const a = new Audio(url); a.loop = true; a.volume = clamp01(mVol()); M.el = a;
      const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
      return true;
    } catch (e) { M.name = null; return false; }
  };
})();
