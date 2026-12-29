/* Sóc Con Bé Tí: tap-and-listen game for 2-3 year olds (VI + EN). Original art and music. */
{
'use strict';
/* ================= helpers ================= */
const TEST = !!window.__TT_TEST__;
const SPEED = TEST ? 0.002 : 1;
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms * SPEED));
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); } catch (e) {} return out; }
};
const DPR = Math.min(window.devicePixelRatio || 1, 2.5);
const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
  speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M12 5l7 7-7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
};
[['gear', 'gear'], ['gHome', 'home'], ['gSay', 'speak'], ['next', 'next'], ['rewHome', 'home'], ['rewAgain', 'play']].forEach(([a, b]) => { $(a).innerHTML = ICON[b]; });

/* ================= content ================= */
const D = window.TT_DATA;
const LINES = D.lines;
const EMOJI = { cat: '🐱', dog: '🐶', chicken: '🐔', duck: '🦆', cow: '🐮', sheep: '🐑', horse: '🐴', frog: '🐸', monkey: '🐵', elephant: '🐘' };
const FRUITS = ['🍎', '🍓', '🍊', '🍌', '🍐'];
const FRIENDS = ['🐶', '🐱', '🐰', '🐻', '🐸', '🐥', '🐼', '🐵'];
const SHAPE_COLORS = ['#ff7043', '#42a5f5', '#66bb6a', '#ab47bc', '#ffca28', '#ec407a'];
const TOPICS = {
  colors: { items: D.colors.map(c => c.id), pre: 'c_' },
  animals: { items: D.animals.map(a => a.id), pre: 'a_' },
  shapes: { items: D.shapes.map(s => s.id), pre: 'h_' },
  count: { items: ['1', '2', '3'], pre: 'n' }
};
const COLOR_HEX = Object.fromEntries(D.colors.map(c => [c.id, c.hex]));
const LANGS = ['vi', 'en'];
const lineText = (id, lang) => (LINES[id] && LINES[id][lang]) || '';
const labelOf = (id, lang) => lineText(id, lang).replace(/[!?.]/g, '').trim().toLocaleUpperCase(lang === 'vi' ? 'vi' : 'en');

/* ================= save & profiles ================= */
const PKEY = 'betí-profiles-v1'.normalize('NFC');
const KID_COLORS = ['#ff8a3d', '#2fa86b', '#4c8dff', '#e0559a', '#9b6bff', '#d9a400'];
function loadProfiles() {
  let P = null;
  try { P = JSON.parse(store.get(PKEY) || 'null'); } catch (e) {}
  if (!P || !Array.isArray(P.list) || !P.list.length) P = { active: 'p1', list: [{ id: 'p1', name: 'Bé 1', color: 0 }] };
  P.list = P.list.filter(p => p && typeof p.id === 'string' && /^p\w{1,20}$/.test(p.id))
    .map(p => ({ id: p.id, name: String(p.name || 'Bé').slice(0, 24), color: Math.abs(p.color | 0) % KID_COLORS.length }));
  if (!P.list.length) P.list = [{ id: 'p1', name: 'Bé 1', color: 0 }];
  if (!P.list.some(p => p.id === P.active)) P.active = P.list[0].id;
  return { active: P.active, list: P.list };
}
const profiles = loadProfiles();
const persistProfiles = () => store.set(PKEY, JSON.stringify(profiles));
const curKid = () => profiles.list.find(p => p.id === profiles.active);
const saveKey = id => 'beti-save-' + (id || profiles.active);
const faceKey = id => 'beti-face-' + (id || profiles.active);
function defaultSave() {
  return { lang: 'vi', mode: 'find', rounds: 6, topics: { colors: true, animals: true, shapes: true, count: true }, seen: {},
    voice: 'auto', voiceName: { vi: '', en: '' }, audio: { master: 0.9, music: 0.3, sfx: 0.7, voice: 1 } };
}
function cleanSave(s) {
  const d = defaultSave();
  if (!s || typeof s !== 'object') return d;
  d.lang = ['vi', 'en', 'both'].includes(s.lang) ? s.lang : 'vi';
  d.mode = s.mode === 'look' ? 'look' : 'find';
  d.rounds = [4, 6, 8, 12].includes(+s.rounds) ? +s.rounds : 6;
  if (s.topics && typeof s.topics === 'object') for (const k of Object.keys(d.topics)) d.topics[k] = s.topics[k] !== false;
  if (s.seen && typeof s.seen === 'object') for (const k of Object.keys(s.seen)) if (/^\w{1,20}$/.test(k)) { const v = Math.round(+s.seen[k]); if (v > 0 && v < 1e6) d.seen[k] = v; }
  d.voice = s.voice === 'off' ? 'off' : 'auto';
  if (s.voiceName && typeof s.voiceName === 'object') for (const l of LANGS) if (typeof s.voiceName[l] === 'string') d.voiceName[l] = s.voiceName[l].slice(0, 120);
  if (s.audio && typeof s.audio === 'object') for (const k of Object.keys(d.audio)) { const v = +s.audio[k]; if (isFinite(v)) d.audio[k] = clamp(v, 0, 1); }
  return d;
}
function loadSave(id) { try { return cleanSave(JSON.parse(store.get(saveKey(id)) || 'null')); } catch (e) { return defaultSave(); } }
let save = loadSave();
const persist = () => store.set(saveKey(), JSON.stringify(save));
persistProfiles();
let faceImg = null;
function loadFace() {
  faceImg = null;
  const d = store.get(faceKey());
  if (d && /^data:image\/(png|jpeg|webp);base64,/.test(d)) { const im = new Image(); im.onload = () => { faceImg = im; renderKids(); }; im.src = d; }
}

/* ================= audio ================= */
let actx = null;
const AUD = { master: null, bus: {}, musicDuck: null };
function audio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    if (actx) {
      AUD.master = actx.createGain(); AUD.master.connect(actx.destination);
      ['music', 'sfx', 'voice'].forEach(k => { const g = actx.createGain(); g.connect(AUD.master); AUD.bus[k] = g; });
      AUD.musicDuck = actx.createGain(); AUD.musicDuck.connect(AUD.bus.music);
      applyVolumes();
    }
  }
  if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
  return actx;
}
function applyVolumes() {
  if (!actx) return;
  const a = save.audio, t = actx.currentTime;
  AUD.master.gain.setTargetAtTime(a.master, t, 0.05);
  AUD.bus.music.gain.setTargetAtTime(a.music * 0.8, t, 0.05);
  AUD.bus.sfx.gain.setTargetAtTime(a.sfx, t, 0.05);
  AUD.bus.voice.gain.setTargetAtTime(a.voice * 1.3, t, 0.05);
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(freq, dur, type, vol, slide, delay) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (delay || 0);
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AUD.bus.sfx);
  o.start(t); o.stop(t + dur + 0.05);
}
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
const sfx = {
  tap() { tone(mtof(76 + pick([0, 2, 4, 7])), 0.14, 'sine', 0.12); },
  count(k) { const f = mtof(72 + PENTA[clamp(k + 1, 0, 11)]); tone(f, 0.22, 'sine', 0.16); tone(f * 2, 0.12, 'sine', 0.04); },
  soft() { tone(mtof(67), 0.18, 'sine', 0.09); tone(mtof(71), 0.18, 'sine', 0.07, 0, 0.1); },
  good() { [0, 4, 7, 12].forEach((d, i) => tone(mtof(72 + d), 0.22, 'triangle', 0.11, 0, i * 0.09)); },
  whoosh() { tone(400, 0.25, 'sine', 0.05, 400); },
  pop() { tone(900, 0.08, 'triangle', 0.14, -500); tone(1500, 0.05, 'sine', 0.05, 0, 0.02); }
};

/* ----- bundled assets (clips and music from assets/manifest.json) ----- */
const BUNDLE = { ready: false, ext: 'mp3', clips: { vi: new Set(), en: new Set() }, music: new Set(), cache: new Map() };
async function loadManifest() {
  if (TEST && !window.__TT_MANIFEST__) return;
  try {
    let m;
    if (window.__TT_MANIFEST__) m = window.__TT_MANIFEST__;
    else { const r = await fetch('assets/manifest.json', { cache: 'no-cache' }); if (!r.ok) return; m = await r.json(); }
    if (m && typeof m === 'object') {
      if (typeof m.ext === 'string' && /^(mp3|wav|ogg|m4a|webm)$/.test(m.ext)) BUNDLE.ext = m.ext;
      for (const l of LANGS) if (m.clips && Array.isArray(m.clips[l])) m.clips[l].forEach(id => { if (typeof id === 'string' && LINES[id]) BUNDLE.clips[l].add(id); });
      if (Array.isArray(m.music)) m.music.forEach(id => { if (typeof id === 'string' && /^\w{1,20}$/.test(id)) BUNDLE.music.add(id); });
    }
  } catch (e) {}
  BUNDLE.ready = true;
  renderVoiceInfo(); renderVoiceList();
}
function decode(ab) {
  return new Promise((res, rej) => { try { const p = actx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } });
}
async function fetchBuf(url) {
  if (BUNDLE.cache.has(url)) return BUNDLE.cache.get(url);
  const pr = (async () => {
    if (!audio()) return null;
    try {
      const r = window.__TT_FETCH__ ? await window.__TT_FETCH__(url) : await fetch(url);
      if (!r.ok) return null;
      return await decode(await r.arrayBuffer());
    } catch (e) { return null; }
  })();
  BUNDLE.cache.set(url, pr);
  const b = await pr; if (!b) BUNDLE.cache.delete(url);
  return b;
}
const FILE_PAGE = /^file:/i.test(location.protocol);
const clipUrl = (lang, id) => `assets/clips/${lang}/${id}.${BUNDLE.ext}`;

/* ----- gentle generative music: short plucked notes only ----- */
const THEMES = {
  home: { bpm: 88, root: 60, prog: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]] },
  play: { bpm: 96, root: 62, prog: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]] },
  reward: { bpm: 112, root: 65, prog: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] }
};
const music = { theme: null, on: false, next: 0, step: 0, deg: 4, timer: null, motif: [], src: null, bundled: null };
function note(freq, t, dur, type, vol) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AUD.musicDuck); o.start(t); o.stop(t + dur + 0.05);
}
function newMotif() { music.motif = Array.from({ length: 8 }, (_, i) => (i % 2 && Math.random() < 0.4) ? null : randi(2, 8)); }
function musicTick() {
  if (!actx || !music.on || !music.theme) return;
  const th = THEMES[music.theme], e = 60 / th.bpm / 2;
  if (music.next < actx.currentTime) music.next = actx.currentTime + 0.05;
  while (music.next < actx.currentTime + 0.18) {
    const s = music.step, bar = Math.floor(s / 8) % 4, pos = s % 8, ch = th.prog[bar], t = music.next;
    if (s % 64 === 0) newMotif();
    if (pos === 0 || pos === 4) note(mtof(th.root - 12 + ch[0]), t, 0.3, 'sine', 0.07);
    if (pos === 2 || pos === 6) ch.forEach((n, i) => note(mtof(th.root + n), t + i * 0.012, 0.22, 'triangle', 0.02));
    const m = music.motif[pos];
    if (m != null && !(bar === 3 && pos > 4)) {
      const deg = clamp(m + (bar === 1 ? 1 : bar === 2 ? -1 : 0), 0, 11), f = mtof(th.root + 12 + PENTA[deg]);
      note(f, t, 0.28, 'sine', 0.04); note(f * 2, t, 0.12, 'sine', 0.008);
    }
    music.step++; music.next += e;
  }
}
async function setMusic(theme) {
  if (music.theme === theme && music.on) return;
  stopMusic();
  music.theme = theme; music.on = true;
  if (!audio()) return;
  if (BUNDLE.music.has(theme)) {
    const buf = await fetchBuf(`assets/music/${theme}.${BUNDLE.ext}`);
    if (buf && music.theme === theme && music.on) {
      const s = actx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(AUD.musicDuck);
      try { s.start(); music.src = s; return; } catch (e) {}
    }
    if (!buf && FILE_PAGE && music.theme === theme && music.on) {
      const a = new Audio(`assets/music/${theme}.${BUNDLE.ext}`); a.loop = true; a.volume = clamp(save.audio.master * save.audio.music * 0.8, 0, 1);
      music.el = a; try { const p = a.play(); if (p && p.catch) p.catch(() => {}); return; } catch (e) {}
    }
    if (music.theme !== theme || !music.on) return;
  }
  music.next = actx.currentTime + 0.1; music.step = 0;
  music.timer = setInterval(musicTick, 40);
}
function stopMusic() {
  music.on = false;
  if (music.timer) { clearInterval(music.timer); music.timer = null; }
  if (music.src) { try { music.src.stop(); } catch (e) {} music.src = null; }
  if (music.el) { try { music.el.pause(); } catch (e) {} music.el = null; }
}
function duck(on) { if (actx) AUD.musicDuck.gain.setTargetAtTime(on ? 0.22 : 1, actx.currentTime, 0.1); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (actx) try { actx.suspend(); } catch (e) {} hush(); }
  else if (actx) try { actx.resume(); } catch (e) {}
});

/* ================= voice ================= */
let voices = [];
const loadVoices = () => { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; } renderVoiceInfo(); };
const langVoices = lang => voices.filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(lang));
function devVoice(lang) {
  const vs = langVoices(lang); if (!vs.length) return null;
  const chosen = save.voiceName[lang] && vs.find(v => v.name === save.voiceName[lang]);
  if (chosen) return chosen;
  const pref = lang === 'en' ? vs.filter(v => /en-(us|gb|au)/i.test(v.lang)) : vs;
  const pool = pref.length ? pref : vs;
  return pool.find(v => /natural|neural|online|premium|enhanced/i.test(v.name)) || pool.find(v => v.localService) || pool[0];
}
if (window.speechSynthesis) { setTimeout(loadVoices, 0); try { speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {} } // deferred: the voice panel code below must load first
const recKey = (lang, id) => 'beti-voice-' + lang + '-' + id;
const recIndex = new Set(store.keys().filter(k => k && k.startsWith('beti-voice-')));
const hasRec = (lang, id) => recIndex.has(recKey(lang, id));
const hasBundle = (lang, id) => BUNDLE.clips[lang] && BUNDLE.clips[lang].has(id);
const recCache = new Map();
async function getRec(lang, id) {
  const k = recKey(lang, id);
  if (!recIndex.has(k) || !audio()) return null;
  if (recCache.has(k)) return recCache.get(k);
  const d = store.get(k); if (!d) return null;
  try {
    const b64 = d.slice(d.indexOf(',') + 1), bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const buf = await decode(u.buffer);
    const c = trimClip(buf); recCache.set(k, c); return c;
  } catch (e) { return null; }
}
function trimClip(buf) {
  const ch = buf.getChannelData(0), n = ch.length, sr = buf.sampleRate;
  let peak = 0; for (let i = 0; i < n; i += 4) peak = Math.max(peak, Math.abs(ch[i]));
  const th = Math.max(0.01, peak * 0.08);
  let a = 0, b = n - 1;
  while (a < n && Math.abs(ch[a]) < th) a++;
  while (b > a && Math.abs(ch[b]) < th) b--;
  const start = Math.max(0, a / sr - 0.06), end = Math.min(buf.duration, b / sr + 0.12);
  return { buf, start, dur: Math.max(0.1, end - start) };
}
async function getBundle(lang, id) {
  if (!hasBundle(lang, id)) return null;
  const buf = await fetchBuf(clipUrl(lang, id));
  if (buf) return { buf, start: 0, dur: buf.duration };
  // a file opened straight from the computer cannot fetch: play through an <audio> element
  return FILE_PAGE ? { url: clipUrl(lang, id) } : null;
}
let curSrc = null, sayTok = 0;
function hush() {
  if (curSrc) { try { curSrc.stop ? curSrc.stop() : curSrc.pause(); } catch (e) {} curSrc = null; }
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
}
function playClip(c, tok) {
  return new Promise(res => {
    if (tok !== sayTok) return res();
    if (c.url) {
      const a = new Audio(c.url); a.volume = clamp(save.audio.master * save.audio.voice, 0, 1);
      let done = false; const fin = () => { if (!done) { done = true; clearTimeout(to); if (curSrc === a) curSrc = null; res(); } };
      a.onended = fin; a.onerror = fin; const to = setTimeout(fin, 8000); curSrc = a;
      try { const p = a.play(); if (p && p.catch) p.catch(fin); } catch (e) { fin(); }
      return;
    }
    const s = actx.createBufferSource(); s.buffer = c.buf; s.connect(AUD.bus.voice);
    let done = false; const fin = () => { if (!done) { done = true; clearTimeout(to); if (curSrc === s) curSrc = null; res(); } };
    s.onended = fin; const to = setTimeout(fin, (c.dur + 0.4) * 1000);
    curSrc = s; try { s.start(0, c.start, c.dur); } catch (e) { fin(); }
  });
}
function speakDevice(text, v, lang) {
  return new Promise(res => {
    let u;
    try { u = new SpeechSynthesisUtterance(text); } catch (e) { return res(false); }
    u.voice = v; u.lang = v.lang; u.rate = lang === 'vi' ? 0.82 : 0.78; u.pitch = 1.1;
    u.volume = clamp(save.audio.master * save.audio.voice * 1.2, 0, 1);
    let done = false; const fin = () => { if (!done) { done = true; clearTimeout(to); res(true); } };
    u.onend = fin; u.onerror = fin;
    const to = setTimeout(fin, 1800 + text.length * 120);
    try { speechSynthesis.speak(u); } catch (e) { fin(); }
  });
}
// a find line ("Đâu là màu vàng?") can be composed from q_where + the name when only the name has a voice
const nameOfFind = id => id.startsWith('f_') ? id.slice(2) : null;
function hasVoice(lang, id) { return hasRec(lang, id) || hasBundle(lang, id); }
function expand(lang, id) {
  if (hasVoice(lang, id)) return [id];
  const n = nameOfFind(id);
  if (n && /^[cah]_/.test(n) && hasVoice(lang, n)) {
    const q = lang === 'en' && /^[ah]_/.test(n) ? 'q_where_the' : 'q_where';
    return [q, n];
  }
  return [id];
}
const TRACE = [];
async function sayOne(lang, ids, tok) {
  let i = 0;
  while (i < ids.length) {
    if (tok !== sayTok) return;
    const id = ids[i];
    if (hasVoice(lang, id)) {
      const c = (hasRec(lang, id) && await getRec(lang, id)) || await getBundle(lang, id);
      if (TEST) TRACE.push([lang, id, c ? 'clip' : 'miss']);
      if (c && tok === sayTok) { await playClip(c, tok); i++; continue; }
    }
    let j = i; const parts = [];
    while (j < ids.length && (j === i || !hasVoice(lang, ids[j]))) { parts.push(lineText(ids[j], lang)); j++; }
    const text = parts.filter(Boolean).join(' ');
    if (TEST) TRACE.push([lang, ids.slice(i, j).join('+'), 'text']);
    if (text) {
      const v = save.voice !== 'off' && save.audio.master * save.audio.voice > 0.01 && window.speechSynthesis && devVoice(lang);
      if (v && tok === sayTok) await speakDevice(text, v, lang);
      else await sleep(500 + text.length * 45);
    }
    i = j;
  }
}
/* say([[lang, [ids]], ...]) plays groups in order; returns false if interrupted */
async function say(groups) {
  const tok = ++sayTok;
  hush(); audio(); duck(true); hero.talk = true;
  for (const [lang, ids] of groups) {
    if (tok !== sayTok) return false;
    const flat = [].concat(...ids.map(id => expand(lang, id)));
    await sayOne(lang, flat, tok);
    await sleep(120);
  }
  if (tok === sayTok) { hero.talk = false; duck(false); }
  return tok === sayTok;
}
const sayLang = (ids, lang) => say([[lang || primLang(), ids]]);
function primLang() { return save.lang === 'en' ? 'en' : 'vi'; }
function langsForName() { return save.lang === 'both' ? ['vi', 'en'] : [primLang()]; }

/* ================= drawing ================= */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function drawHero(c, x, y, s, t, o) {
  o = o || {};
  c.save();
  c.fillStyle = 'rgba(38,54,74,.18)';
  c.beginPath(); c.ellipse(x, y + 2, 40 * s, 8 * s, 0, 0, 7); c.fill();
  c.translate(x, y); c.scale(s, s);
  const hb = o.happy ? Math.abs(Math.sin(t * 9)) * -10 : Math.sin(t * 2) * 1.2;
  c.translate(0, hb);
  c.save(); c.translate(-16, -20); c.rotate(Math.sin(t * 3) * 0.07);
  c.fillStyle = '#c66f33';
  c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(-62, 6, -70, -66, -36, -92); c.bezierCurveTo(-10, -110, 20, -96, 8, -72); c.bezierCurveTo(-22, -64, -26, -26, 10, -12);
  c.closePath(); c.fill();
  c.strokeStyle = '#eba46a'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, -6); c.bezierCurveTo(-46, -10, -50, -62, -28, -82); c.stroke();
  c.restore();
  c.fillStyle = '#a95c2c';
  c.beginPath(); c.ellipse(-10, -6, 13, 8, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(14, -5, 11, 7, 0, 0, 7); c.fill();
  c.fillStyle = '#d9843f'; c.beginPath(); c.ellipse(0, -30, 26, 30, 0, 0, 7); c.fill();
  c.fillStyle = '#ffe3bf'; c.beginPath(); c.ellipse(10, -26, 14, 20, 0, 0, 7); c.fill();
  c.fillStyle = '#c66f33';
  const wave = o.happy ? -14 + Math.sin(t * 12) * 6 : 0;
  c.beginPath(); c.ellipse(22, -38 + wave, 8, 5, 0.4, 0, 7); c.fill();
  const hy = -64;
  c.fillStyle = '#d9843f';
  c.beginPath(); c.moveTo(6, hy - 14); c.lineTo(12, hy - 38); c.lineTo(22, hy - 18); c.fill();
  c.fillStyle = '#ffb3a7'; c.beginPath(); c.moveTo(10, hy - 16); c.lineTo(13, hy - 31); c.lineTo(19, hy - 18); c.fill();
  const open = o.talk ? (Math.sin(t * 16) > 0 ? 1 : 0.3) : 0;
  if (o.face) {
    c.save(); c.beginPath(); c.arc(22, hy, 25, 0, 7); c.clip();
    c.drawImage(o.face, -3, hy - 25, 50, 50); c.restore();
    c.strokeStyle = '#d9843f'; c.lineWidth = 4; c.beginPath(); c.arc(22, hy, 25, 0, 7); c.stroke();
  } else {
    c.fillStyle = '#d9843f'; c.beginPath(); c.arc(20, hy, 21, 0, 7); c.fill();
    c.fillStyle = '#ffe3bf'; c.beginPath(); c.ellipse(34, hy + 7, 12, 10, 0, 0, 7); c.fill();
    const blink = (t % 4) < 0.12;
    if (blink) { c.strokeStyle = '#26364a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(22, hy - 5); c.lineTo(33, hy - 5); c.stroke(); }
    else {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(27, hy - 5, 6.5, 0, 7); c.fill();
      c.fillStyle = '#26364a'; c.beginPath(); c.arc(29, hy - 5, 3.6, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(30, hy - 6.5, 1.2, 0, 7); c.fill();
    }
    c.fillStyle = '#5a3a2a'; c.beginPath(); c.arc(45, hy + 4, 3.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,120,140,.55)'; c.beginPath(); c.arc(28, hy + 8, 4, 0, 7); c.fill();
    if (open) { c.fillStyle = '#7a2f2f'; c.beginPath(); c.ellipse(39, hy + 12, 4.5, 4 * open, 0, 0, 7); c.fill(); }
    else { c.strokeStyle = '#26364a'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(39, hy + 8, 5, 0.2, Math.PI * 0.8); c.stroke(); }
  }
  c.fillStyle = '#ff6b5e'; rr(c, 2, hy + 16, 30, 9, 4.5); c.fill();
  c.beginPath(); c.moveTo(6, hy + 22); c.lineTo(-4, hy + 34); c.lineTo(10, hy + 28); c.fill();
  if (o.face && o.talk && open > 0.5) { c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText('♪', 46, hy - 18); }
  c.restore();
}
const hero = { talk: false, happyUntil: 0 };
function sizeCanvas(cv) {
  const w = cv.clientWidth || 100, h = cv.clientHeight || 100;
  if (cv.width !== Math.round(w * DPR) || cv.height !== Math.round(h * DPR)) { cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); }
  return [w, h];
}
function paintHero(cv, t) {
  if (!cv || !cv.offsetParent) return;
  const [w, h] = sizeCanvas(cv); const c = cv.getContext('2d');
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
  const s = Math.min(w / 150, h / 164);
  drawHero(c, w / 2 + 20 * s, h - 11 * s, s, t, { talk: hero.talk, happy: t * 1000 < hero.happyUntil, face: faceImg });
}
function drawBG() {
  const cv = $('bg'); const [w, h] = sizeCanvas(cv); const c = cv.getContext('2d');
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fd3ff'); g.addColorStop(0.7, '#d9f3ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const sx = w * 0.88, sy = h * 0.1, sr = Math.min(w, h) * 0.06;
  c.fillStyle = 'rgba(255,225,120,.35)'; c.beginPath(); c.arc(sx, sy, sr * 1.7, 0, 7); c.fill();
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.fill();
  c.fillStyle = '#a7dd84'; c.beginPath(); c.moveTo(0, h * 0.66); c.quadraticCurveTo(w * 0.25, h * 0.54, w * 0.55, h * 0.64); c.quadraticCurveTo(w * 0.8, h * 0.56, w, h * 0.62); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = '#7cc95a'; c.beginPath(); c.moveTo(0, h * 0.78); c.quadraticCurveTo(w * 0.4, h * 0.7, w, h * 0.76); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  const cols = ['#fff', '#ffd24a', '#ff8fb1', '#b79cff'];
  for (let i = 0; i < Math.round(w / 40); i++) { const x = (i * 97) % w, y = h * 0.82 + ((i * 53) % (h * 0.16)); c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
}
/* SVG art */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(v * k), 0, 255);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
function balloonSVG(hex) {
  return `<svg viewBox="0 0 100 135"><path d="M50 96 q-4 14 3 22 q6 8 -1 16" fill="none" stroke="#7b8794" stroke-width="2"/>
<ellipse cx="50" cy="48" rx="40" ry="46" fill="${hex}"/><path d="M44 93 h12 l-6 7z" fill="${shade(hex, 0.8)}"/>
<ellipse cx="34" cy="28" rx="9" ry="14" fill="#fff" opacity=".45" transform="rotate(-25 34 28)"/></svg>`;
}
function faceSVG(cx, cy, k) {
  return `<circle cx="${cx - 12 * k}" cy="${cy - 4 * k}" r="${5 * k}" fill="#26364a"/><circle cx="${cx + 12 * k}" cy="${cy - 4 * k}" r="${5 * k}" fill="#26364a"/>
<circle cx="${cx - 10.5 * k}" cy="${cy - 5.5 * k}" r="${1.6 * k}" fill="#fff"/><circle cx="${cx + 13.5 * k}" cy="${cy - 5.5 * k}" r="${1.6 * k}" fill="#fff"/>
<path d="M${cx - 9 * k} ${cy + 7 * k} q${9 * k} ${9 * k} ${18 * k} 0" fill="none" stroke="#26364a" stroke-width="${3 * k}" stroke-linecap="round"/>
<circle cx="${cx - 20 * k}" cy="${cy + 6 * k}" r="${4 * k}" fill="#ff8fa3" opacity=".6"/><circle cx="${cx + 20 * k}" cy="${cy + 6 * k}" r="${4 * k}" fill="#ff8fa3" opacity=".6"/>`;
}
function shapeSVG(kind, hex) {
  const st = `fill="${hex}" stroke="${shade(hex, 0.75)}" stroke-width="5" stroke-linejoin="round"`;
  let body = '', fy = 54;
  if (kind === 'circle') body = `<circle cx="50" cy="50" r="42" ${st}/>`;
  if (kind === 'square') body = `<rect x="10" y="10" width="80" height="80" rx="8" ${st}/>`;
  if (kind === 'triangle') { body = `<path d="M50 8 L93 88 L7 88 Z" ${st}/>`; fy = 64; }
  if (kind === 'star') { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; p.push((50 + Math.cos(a) * r).toFixed(1) + ' ' + (54 + Math.sin(a) * r).toFixed(1)); } body = `<path d="M${p.join(' L')} Z" ${st}/>`; fy = 56; }
  if (kind === 'heart') { body = `<path d="M50 88 C10 62 4 36 20 22 C32 12 46 18 50 30 C54 18 68 12 80 22 C96 36 90 62 50 88 Z" ${st}/>`; fy = 46; }
  return `<svg viewBox="0 0 100 100">${body}${faceSVG(50, fy, kind === 'star' ? 0.6 : 0.85)}</svg>`;
}
const TOPIC_ART = {
  colors: `<svg viewBox="0 0 120 100"><g transform="translate(4 6) scale(.55)">${balloonSVG('#e53935').slice(28, -6)}</g><g transform="translate(36 0) scale(.62)">${balloonSVG('#fdd835').slice(28, -6)}</g><g transform="translate(72 8) scale(.55)">${balloonSVG('#1e88e5').slice(28, -6)}</g></svg>`,
  animals: `<svg viewBox="0 0 120 100"><text x="60" y="78" font-size="78" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">🐱</text></svg>`,
  shapes: `<svg viewBox="0 0 120 100"><circle cx="30" cy="34" r="22" fill="#ff7043"/><rect x="66" y="12" width="44" height="44" rx="6" fill="#42a5f5"/><path d="M60 50 L86 94 L34 94Z" fill="#66bb6a"/></svg>`,
  count: `<svg viewBox="0 0 120 100"><g font-family="Baloo 2,sans-serif" font-weight="800" font-size="40" text-anchor="middle"><text x="22" y="40" fill="#e2574c">1</text><text x="60" y="40" fill="#2fa86b">2</text><text x="98" y="40" fill="#4c8dff">3</text></g><text x="60" y="94" font-size="40" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">🍎🍎🍎</text></svg>`
};
document.querySelectorAll('.topic').forEach(b => { b.innerHTML = TOPIC_ART[b.dataset.topic]; });

/* fx */
const fx = { parts: [], cv: $('fx'), dirty: false };
function burst(x, y, n, big) {
  const cols = ['#ffd24a', '#ff8a3d', '#2fa86b', '#4c8dff', '#e0559a', '#fff'];
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(2, big ? 11 : 7);
    fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 4 : 2), life: rand(40, 80), r: rand(4, big ? 10 : 7), col: pick(cols), star: Math.random() < 0.5, rot: rand(0, 6) });
  }
}
function paintFx() {
  const cv = fx.cv;
  if (!fx.parts.length && !fx.dirty) return;
  const [w, h] = sizeCanvas(cv); const c = cv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
  fx.dirty = fx.parts.length > 0;
  fx.parts = fx.parts.filter(p => (p.life -= 1) > 0);
  for (const p of fx.parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.vx *= 0.99; p.rot += 0.1;
    c.globalAlpha = Math.min(1, p.life / 30); c.fillStyle = p.col;
    if (p.star) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = p.rot + i * Math.PI / 5, r = i % 2 ? p.r * 0.45 : p.r; c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } c.fill(); }
    else { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); c.restore(); }
  }
  c.globalAlpha = 1;
}
function burstAt(elm, n, big) { const r = elm.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n, big); }
const reduced = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
function frame(ts) {
  const t = ts / 1000;
  paintHero($('homeHero'), t); paintHero($('gameHero'), t); paintHero($('rewHero'), t);
  if (!reduced) paintFx(); else fx.parts = [];
  requestAnimationFrame(frame);
}

/* ================= screens ================= */
let screen = 'scrHome';
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  screen = id;
  if (id !== 'scrGame') endGame();
  if (id !== 'scrReward') endReward();
  if (id === 'scrHome') { renderKids(); renderTopics(); if (unlocked) setMusic('home'); }
}
let unlocked = false;
function firstGesture() {
  unlocked = true; audio();
  try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  if (screen === 'scrHome') setMusic('home');
}
document.addEventListener('pointerdown', function once() { firstGesture(); document.removeEventListener('pointerdown', once, true); }, true);
document.addEventListener('gesturestart', e => e.preventDefault());
function avatarStyle(p) {
  const f = store.get(faceKey(p.id));
  if (f && /^data:image\/(png|jpeg|webp);base64,/.test(f)) return `background-image:url("${f}")`;
  return `background:${KID_COLORS[p.color]}`;
}
function renderKids() {
  const box = $('kids'); box.innerHTML = '';
  if (profiles.list.length < 2) return;
  profiles.list.forEach(p => {
    const b = el('button', 'kid' + (p.id === profiles.active ? ' on' : ''), box);
    b.setAttribute('style', avatarStyle(p)); b.setAttribute('aria-label', p.name);
    if (!store.get(faceKey(p.id))) b.textContent = (p.name.trim()[0] || 'B').toUpperCase();
    b.onclick = () => { switchKid(p.id); say([[primLang(), ['hello']]]); };
  });
}
function switchKid(id) {
  if (!profiles.list.some(p => p.id === id)) return;
  profiles.active = id; persistProfiles(); save = loadSave(); loadFace(); applyVolumes(); renderKids(); renderTopics();
}
function renderTopics() {
  document.querySelectorAll('.topic').forEach(b => { b.hidden = !save.topics[b.dataset.topic]; });
  if (!Object.values(save.topics).some(Boolean)) document.querySelectorAll('.topic').forEach(b => { b.hidden = false; });
}
$('homeHero').addEventListener('click', () => { hero.happyUntil = performance.now() + 1200; sfx.tap(); say([[primLang(), ['hello']]]); });
document.querySelectorAll('.topic').forEach(b => b.addEventListener('click', () => { sfx.tap(); startTopic(b.dataset.topic); }));

/* hold-to-activate buttons (home in game, parent gear) */
function holdButton(btn, wrap, hintEl, ms, onDone) {
  let t0 = 0, raf = 0, hintT = 0;
  const stop = () => { t0 = 0; cancelAnimationFrame(raf); wrap.style.setProperty('--p', 0); };
  const loop = () => {
    if (!t0) return;
    const p = (performance.now() - t0) / ms;
    wrap.style.setProperty('--p', Math.min(1, p));
    if (p >= 1) { stop(); onDone(); return; }
    raf = requestAnimationFrame(loop);
  };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); loop(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => {
    if (t0 && performance.now() - t0 < ms * 0.4) { hintEl.style.display = 'block'; clearTimeout(hintT); hintT = setTimeout(() => hintEl.style.display = 'none', 2500); }
    stop();
  }));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } });
}
holdButton($('gear'), $('gearWrap'), $('gearHint'), 2000, () => openParent());
holdButton($('gHome'), $('homeWrap'), $('homeHint'), 1000, () => show('scrHome'));

/* ================= game ================= */
const G = { tok: 0, topic: null, plan: [], i: 0, round: null, idle: 0, idleN: 0, busy: false, lastFriend: '' };
function endGame() { G.tok++; clearTimeout(G.idle); hush(); sayTok++; hero.talk = false; $('next').className = 'rbtn go'; friendOff(); }
function leastSeen(topic, n) {
  const pre = TOPICS[topic].pre, items = TOPICS[topic].items;
  const sorted = shuffle(items).sort((a, b) => (save.seen[pre + a] || 0) - (save.seen[pre + b] || 0));
  return sorted.slice(0, n);
}
function buildPlan(topic) {
  const R = save.rounds, plan = [];
  if (topic === 'count') {
    const ns = [1, 2, 3];
    for (let i = 0; i < R; i++) {
      if (save.mode === 'look' || i < 2 || i % 2 === 0) plan.push({ k: 'count', n: i < 3 ? ns[i] : randi(1, 3) });
      else { const [a, b] = shuffle(ns).slice(0, 2); plan.push({ k: 'findn', t: a, o: b }); }
    }
    return plan;
  }
  const items = TOPICS[topic].items;
  if (save.mode === 'look') {
    let order = leastSeen(topic, items.length);
    while (order.length < R) order = order.concat(shuffle(items));
    return order.slice(0, R).map(t => ({ k: 'look', t }));
  }
  const newCount = Math.min(items.length, Math.max(2, Math.ceil(R / 2)));
  const fresh = leastSeen(topic, newCount), met = [];
  let fi = 0;
  while (plan.length < R) {
    const wantNew = fi < fresh.length && (met.length < 2 || plan.length % 2 === 1);
    if (wantNew) { met.push(fresh[fi]); plan.push({ k: 'look', t: fresh[fi++] }); continue; }
    const t = plan.length && plan[plan.length - 1].k === 'look' ? plan[plan.length - 1].t : pick(met);
    const others = items.filter(x => x !== t);
    const o = pick(others.filter(x => met.includes(x)).length && Math.random() < 0.6 ? others.filter(x => met.includes(x)) : others);
    plan.push({ k: 'find', t, o });
  }
  return plan;
}
function startTopic(topic) {
  G.topic = topic; G.plan = buildPlan(topic); G.i = 0;
  show('scrGame'); setMusic('play');
  const dots = $('gDots'); dots.innerHTML = '';
  G.plan.forEach(() => el('i', 'pdot', dots));
  say([[primLang(), ['t_' + topic]]]).then(ok => { if (ok && screen === 'scrGame') startRound(); });
}
function setDots() { [...$('gDots').children].forEach((d, i) => d.classList.toggle('on', i < G.i)); }
function nameId(topic, t) { return TOPICS[topic].pre + t; }
function itemArt(topic, t, two) {
  if (topic === 'colors') return balloonSVG(COLOR_HEX[t]);
  if (topic === 'shapes') return shapeSVG(t, two ? two : pick(SHAPE_COLORS));
  if (topic === 'animals') return `<div class="emo">${EMOJI[t]}</div>`;
  return '';
}
function makeCard(cls) {
  const c = el('button', 'card ' + cls, $('play'));
  requestAnimationFrame(() => { const r = c.getBoundingClientRect(); c.style.setProperty('--s', Math.round(r.width || 300) + 'px'); });
  return c;
}
function setLabel(t) { const l = $('label'); l.textContent = t || ''; l.classList.toggle('on', !!t); }
function roundLang() { return save.lang === 'both' ? (G.i % 2 ? 'en' : 'vi') : primLang(); }
function nameGroups(topic, t) {
  const id = nameId(topic, t);
  return langsForName().map(l => [l, topic === 'animals' ? [id, 's_' + t] : [id]]);
}
function labelFor(id) { return langsForName().map(l => labelOf(id, l)).join(' · '); }
function poke(fn) {
  clearTimeout(G.idle);
  const tok = G.tok;
  G.idle = setTimeout(() => { if (tok === G.tok && G.idleN < 2 && $('parent').hidden) { G.idleN++; fn(); } }, 9000 * SPEED);
}
function startRound() {
  if (screen !== 'scrGame') return;
  const tok = ++G.tok; clearTimeout(G.idle); G.idleN = 0; G.busy = false;
  $('play').innerHTML = ''; $('play').className = ''; setLabel(''); setDots(); friendOff();
  $('next').className = 'rbtn go';
  if (G.i >= G.plan.length) { startReward(); return; }
  const r = G.plan[G.i]; G.round = r;
  if (r.k === 'look') roundLook(r, tok);
  else if (r.k === 'find') roundFind(r, tok);
  else if (r.k === 'count') roundCount(r, tok);
  else roundFindN(r, tok);
}
function markSeen(id) { save.seen[id] = (save.seen[id] || 0) + 1; persist(); }
function nextRound() { if (G.busy) return; G.i++; sfx.whoosh(); startRound(); }
$('next').addEventListener('click', () => { if (screen === 'scrGame') nextRound(); });
function showNext(tok) {
  if (tok !== G.tok) return;
  $('next').classList.add('on');
  poke(() => { $('next').classList.add('pulse'); say([[primLang(), ['tap_me']]]); });
}
/* one big item: look and listen */
function roundLook(r, tok) {
  const id = nameId(G.topic, r.t), card = makeCard('one');
  card.innerHTML = itemArt(G.topic, r.t); card.setAttribute('aria-label', labelFor(id));
  setLabel(labelFor(id)); markSeen(id);
  G.repeat = () => say(nameGroups(G.topic, r.t));
  card.addEventListener('click', () => {
    if (tok !== G.tok) return;
    card.classList.remove('bounce'); void card.offsetWidth; card.classList.add('bounce');
    sfx.tap(); burstAt(card, 8);
    say(nameGroups(G.topic, r.t)).then(ok => { if (ok) showNext(tok); });
  });
  sleep(350).then(() => tok === G.tok && say(nameGroups(G.topic, r.t))).then(ok => { if (ok) showNext(tok); });
}
/* two big choices: find the one named */
function findGroups(r, lang) {
  const id = r.k === 'findn' ? 'f_n' + r.t : 'f_' + nameId(G.topic, r.t);
  return [[lang, [id]]];
}
function roundFind(r, tok) {
  $('play').className = 'pair';
  const lang = roundLang(), tid = nameId(G.topic, r.t);
  const colors = shuffle(SHAPE_COLORS);
  const opts = shuffle([r.t, r.o]);
  let wrong = 0;
  const cards = opts.map((t, k) => {
    const c = makeCard('two'); c.innerHTML = itemArt(G.topic, t, colors[k]); c.dataset.t = t;
    c.setAttribute('aria-label', labelOf(nameId(G.topic, t), lang));
    return c;
  });
  const ask = () => say(findGroups(r, lang));
  G.repeat = ask;
  cards.forEach(c => c.addEventListener('click', async () => {
    if (tok !== G.tok || G.busy) return;
    const t = c.dataset.t;
    if (t === r.t) {
      G.busy = true; clearTimeout(G.idle); markSeen(tid);
      c.classList.add('yes'); cards.forEach(x => { if (x !== c) x.classList.add('dim'); });
      setLabel(labelOf(tid, lang)); sfx.good(); burstAt(c, 30, true); hero.happyUntil = performance.now() + 1600;
      const ok = await celebrate(lang, G.topic === 'animals' ? [tid, 's_' + r.t] : [tid]);
      if (ok && tok === G.tok) { await sleep(400); G.busy = false; if (tok === G.tok) { G.i++; startRound(); } }
      return;
    }
    wrong++; clearTimeout(G.idle);
    c.classList.remove('soft'); void c.offsetWidth; c.classList.add('soft'); sfx.soft();
    const nid = nameId(G.topic, t);
    const groups = [[lang, G.topic === 'animals' ? [nid, 's_' + t] : [nid]]];
    if (wrong >= 2) {
      const right = cards.find(x => x.dataset.t === r.t);
      right.classList.remove('glow'); void right.offsetWidth; right.classList.add('glow');
      groups.push([lang, ['hint', tid]]);
    } else groups.push(...findGroups(r, lang));
    if (await say(groups)) poke(ask);
  }));
  sleep(350).then(() => tok === G.tok && ask()).then(ok => { if (ok) poke(ask); });
}
async function celebrate(lang, ids) {
  const g = pick(['good1', 'good2', 'good3', 'good4', 'good5', 'good6']);
  friendOn(lineText(g, lang));
  const ok = await say([[lang, ids.concat([g])]]);
  setTimeout(friendOff, 600 * SPEED);
  return ok;
}
function friendOn(text) {
  const f = $('friend');
  let e = pick(FRIENDS); if (e === G.lastFriend) e = pick(FRIENDS); G.lastFriend = e;
  f.innerHTML = esc(e) + '<b></b>'; f.querySelector('b').textContent = text; f.classList.add('on');
}
function friendOff() { $('friend').classList.remove('on'); }
/* counting 1-3: tap each fruit */
function fruitsCard(cls, n, fruit) {
  const c = makeCard(cls); const box = el('div', 'fruits', c);
  for (let i = 0; i < n; i++) { const f = el('span', 'fr', box); f.textContent = fruit; }
  return c;
}
function roundCount(r, tok) {
  const lang = roundLang(), fruit = pick(FRUITS);
  const card = fruitsCard('one', r.n, fruit); card.setAttribute('aria-label', labelOf('tot' + r.n, lang));
  let k = 0;
  const frs = [...card.querySelectorAll('.fr')];
  G.repeat = () => say([[lang, k ? ['n' + k] : ['count_tap']]]);
  const tapFruit = async f => {
    if (tok !== G.tok || G.busy) return;
    if (f.classList.contains('done')) { f.classList.remove('bounce'); void f.offsetWidth; f.classList.add('bounce'); say([[lang, ['n' + f.dataset.k]]]); return; }
    k++; f.dataset.k = k; f.classList.add('done', 'bounce'); el('span', 'badge', f).textContent = k;
    sfx.count(k); burstAt(f, 10); clearTimeout(G.idle);
    setLabel(labelOf('n' + k, lang));
    if (k < r.n) { if (await say([[lang, ['n' + k]]])) poke(() => say([[lang, ['count_tap']]])); return; }
    G.busy = true; markSeen('n' + r.n);
    await say([[lang, ['n' + k]]]);
    if (tok !== G.tok) return;
    setLabel(labelOf('tot' + r.n, lang)); hero.happyUntil = performance.now() + 1600; sfx.good(); burstAt(card, 26, true);
    const ok = await celebrate(lang, ['tot' + r.n]);
    if (ok && tok === G.tok) { G.busy = false; showNext(tok); }
  };
  frs.forEach(f => f.addEventListener('click', e => { e.stopPropagation(); tapFruit(f); }));
  card.addEventListener('click', () => { const f = frs.find(x => !x.classList.contains('done')); if (f) tapFruit(f); else if (!G.busy) G.repeat(); });
  sleep(350).then(() => tok === G.tok && say([[lang, ['count_tap']]])).then(ok => { if (ok) poke(() => say([[lang, ['count_tap']]])); });
}
function roundFindN(r, tok) {
  $('play').className = 'pair';
  const lang = roundLang(), fruit = pick(FRUITS);
  let wrong = 0;
  const cards = shuffle([r.t, r.o]).map(n => { const c = fruitsCard('two', n, fruit); c.dataset.n = n; c.setAttribute('aria-label', labelOf('tot' + n, lang)); return c; });
  const ask = () => say(findGroups(r, lang));
  G.repeat = ask;
  cards.forEach(c => c.addEventListener('click', async () => {
    if (tok !== G.tok || G.busy) return;
    const n = +c.dataset.n;
    if (n === r.t) {
      G.busy = true; clearTimeout(G.idle); markSeen('n' + n);
      c.classList.add('yes'); cards.forEach(x => { if (x !== c) x.classList.add('dim'); });
      setLabel(labelOf('n' + n, lang)); sfx.good(); burstAt(c, 30, true); hero.happyUntil = performance.now() + 1600;
      const ok = await celebrate(lang, ['tot' + n]);
      if (ok && tok === G.tok) { await sleep(400); G.busy = false; if (tok === G.tok) { G.i++; startRound(); } }
      return;
    }
    wrong++; clearTimeout(G.idle);
    c.classList.remove('soft'); void c.offsetWidth; c.classList.add('soft'); sfx.soft();
    const groups = [[lang, ['tot' + n]]];
    if (wrong >= 2) { const right = cards.find(x => +x.dataset.n === r.t); right.classList.remove('glow'); void right.offsetWidth; right.classList.add('glow'); groups.push([lang, ['hint', 'tot' + r.t]]); }
    else groups.push(...findGroups(r, lang));
    if (await say(groups)) poke(ask);
  }));
  sleep(350).then(() => tok === G.tok && ask()).then(ok => { if (ok) poke(ask); });
}
$('gSay').addEventListener('click', () => { if (G.repeat && !G.busy) G.repeat(); });

/* ================= reward: balloons ================= */
const REW = { tok: 0, timers: [], popped: 0 };
function endReward() { REW.tok++; REW.timers.forEach(clearTimeout); REW.timers = []; document.querySelectorAll('.bal').forEach(b => b.remove()); }
function startReward() {
  show('scrReward'); setMusic('reward');
  const tok = ++REW.tok; REW.popped = 0;
  hero.happyUntil = performance.now() + 2500;
  say([[primLang(), ['balloons']]]);
  const ids = shuffle(D.colors.map(c => c.id)).concat(shuffle(D.colors.map(c => c.id))).slice(0, 12);
  ids.forEach((cid, i) => REW.timers.push(setTimeout(() => { if (tok === REW.tok) spawnBalloon(cid, i); }, (600 + i * 1100) * SPEED)));
}
function spawnBalloon(cid, i) {
  const b = el('button', 'bal', $('scrReward'));
  b.innerHTML = balloonSVG(COLOR_HEX[cid]);
  b.style.left = (6 + ((i * 37) % 76)) + '%';
  b.style.setProperty('--d', (9 + Math.random() * 3).toFixed(1) + 's');
  b.setAttribute('aria-label', labelOf('c_' + cid, primLang()));
  b.addEventListener('animationend', e => { if (e.animationName === 'rise' || e.animationName === 'popb') b.remove(); });
  b.addEventListener('click', () => {
    if (b.classList.contains('pop')) return;
    b.style.setProperty('--t', getComputedStyle(b).transform === 'none' ? 'none' : getComputedStyle(b).transform);
    b.classList.add('pop'); sfx.pop(); burstAt(b, 16); REW.popped++;
    if (reduced || TEST) setTimeout(() => b.remove(), 300 * SPEED);
    const lang = save.lang === 'both' ? (REW.popped % 2 ? 'vi' : 'en') : primLang();
    say([[lang, ['c_' + cid]]]);
  });
}
$('rewHome').addEventListener('click', () => { say([[primLang(), ['bye']]]); show('scrHome'); });
$('rewAgain').addEventListener('click', () => { if (G.topic) startTopic(G.topic); });

/* ================= parent area ================= */
function openParent() { $('parent').hidden = false; stopMusic(); hush(); sayTok++; clearTimeout(G.idle); renderParent(); }
function closeParent() {
  stopRec(true); $('parent').hidden = true; renderKids(); renderTopics();
  setMusic(screen === 'scrHome' ? 'home' : screen === 'scrGame' ? 'play' : 'reward');
  if (screen === 'scrGame' && G.repeat && !G.busy) G.repeat();
}
$('pClose').onclick = closeParent;
document.querySelectorAll('#pTabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#pTabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.pb').forEach(x => x.classList.toggle('on', x.id === 'pb-' + b.dataset.t));
  if (b.dataset.t === 'face') drawFaceEditor();
});
const TOPIC_NAMES = { colors: 'Màu sắc', animals: 'Con vật', shapes: 'Các hình', count: 'Đếm 1 đến 3' };
function renderParent() {
  $('selLang').value = save.lang; $('selRounds').value = String(save.rounds); $('selVoice').value = save.voice;
  document.querySelectorAll('input[name=mode]').forEach(i => { i.checked = i.value === save.mode; });
  const tc = $('topicChecks'); tc.innerHTML = '';
  Object.keys(TOPIC_NAMES).forEach(k => {
    const l = el('label', '', tc); const i = el('input', '', l); i.type = 'checkbox'; i.checked = save.topics[k];
    l.appendChild(document.createTextNode(' ' + TOPIC_NAMES[k]));
    i.onchange = () => { save.topics[k] = i.checked; persist(); };
  });
  document.querySelectorAll('#pb-sound input').forEach(i => { i.value = save.audio[i.dataset.a]; });
  recLang = primLang(); $('selRecLang').value = recLang;
  renderKidList(); renderVoiceInfo(); guide.i = -1; renderVoiceList();
  faceEd.img = null; $('faceSave').disabled = true; $('faceMsg').textContent = ''; drawFaceEditor();
}
$('selLang').onchange = e => { save.lang = ['vi', 'en', 'both'].includes(e.target.value) ? e.target.value : 'vi'; persist(); recLang = primLang(); $('selRecLang').value = recLang; renderVoiceInfo(); guide.i = -1; renderVoiceList(); };
$('selRounds').onchange = e => { save.rounds = [4, 6, 8, 12].includes(+e.target.value) ? +e.target.value : 6; persist(); };
document.querySelectorAll('input[name=mode]').forEach(i => i.onchange = () => { if (i.checked) { save.mode = i.value === 'look' ? 'look' : 'find'; persist(); } });
$('selVoice').onchange = e => { save.voice = e.target.value === 'off' ? 'off' : 'auto'; persist(); renderVoiceInfo(); };
$('selDevVoice').onchange = e => { save.voiceName[recLang] = String(e.target.value || '').slice(0, 120); persist(); renderVoiceInfo(); say([[recLang, ['c_yellow']]]); };
document.querySelectorAll('#pb-sound input').forEach(i => i.oninput = () => { save.audio[i.dataset.a] = clamp(+i.value, 0, 1); applyVolumes(); persist(); });
document.querySelectorAll('#pb-sound input').forEach(i => i.onchange = () => { audio(); if (i.dataset.a === 'voice') say([[primLang(), ['c_yellow']]]); else sfx.good(); });
function askInline(box, text, yesLabel, onYes) {
  box.innerHTML = '';
  const a = el('div', 'ask', box); el('span', 'grow', a).textContent = text;
  const y = el('button', 'btn red sm', a); y.textContent = yesLabel;
  const n = el('button', 'btn sm', a); n.textContent = 'Thôi';
  y.onclick = () => { box.innerHTML = ''; onYes(); }; n.onclick = () => { box.innerHTML = ''; };
}
function renderKidList() {
  const box = $('kidList'); box.innerHTML = '';
  profiles.list.forEach(p => {
    const r = el('div', 'row', box);
    const av = el('div', 'av', r); av.setAttribute('style', avatarStyle(p)); if (!store.get(faceKey(p.id))) av.textContent = (p.name.trim()[0] || 'B').toUpperCase();
    const inp = el('input', 'grow', r); inp.type = 'text'; inp.value = p.name; inp.maxLength = 24; inp.id = 'kidname-' + p.id; inp.setAttribute('aria-label', 'Tên bé');
    inp.onchange = () => { p.name = inp.value.trim().slice(0, 24) || 'Bé'; persistProfiles(); };
    if (p.id === profiles.active) el('span', 'tagOn', r).textContent = 'Đang chơi';
    else { const b = el('button', 'btn sm', r); b.textContent = 'Chọn'; b.onclick = () => { switchKid(p.id); renderParent(); }; }
    const col = el('button', 'btn sm', r); col.textContent = 'Đổi màu'; col.onclick = () => { p.color = (p.color + 1) % KID_COLORS.length; persistProfiles(); renderKidList(); };
    if (profiles.list.length > 1) {
      const del = el('button', 'btn red sm', r); del.textContent = 'Xoá';
      const askBox = el('div', '', box); askBox.style.width = '100%';
      del.onclick = () => askInline(askBox, `Xoá ${p.name}? Ảnh và cài đặt của bé này sẽ mất.`, 'Xoá', () => {
        profiles.list = profiles.list.filter(x => x.id !== p.id);
        store.del(saveKey(p.id)); store.del(faceKey(p.id));
        if (profiles.active === p.id) profiles.active = profiles.list[0].id;
        persistProfiles(); save = loadSave(); loadFace(); applyVolumes(); renderParent();
      });
    }
  });
}
$('kidAdd').onclick = () => {
  if (profiles.list.length >= 8) return;
  let k = 1; while (profiles.list.some(p => p.id === 'p' + k)) k++;
  const p = { id: 'p' + k, name: 'Bé ' + (profiles.list.length + 1), color: profiles.list.length % KID_COLORS.length };
  profiles.list.push(p); persistProfiles();
  const s = defaultSave(); s.lang = save.lang; s.voice = save.voice; s.audio = Object.assign({}, save.audio);
  store.set(saveKey(p.id), JSON.stringify(s));
  renderKidList();
  const inp = $('kidname-' + p.id); if (inp) { inp.focus(); inp.select(); }
};
/* voice info, recording */
let recLang = 'vi';
function recIds() { return Object.keys(LINES).filter(id => LINES[id].parentRec); }
function renderVoiceInfo() {
  const box = $('voiceInfo'); if (!box) return;
  const lines = [];
  for (const lang of save.lang === 'both' ? LANGS : [primLang()]) {
    const ln = lang === 'vi' ? 'tiếng Việt' : 'tiếng Anh';
    const nb = BUNDLE.clips[lang].size, nr = recIds().filter(id => hasRec(lang, id)).length, v = window.speechSynthesis ? devVoice(lang) : null;
    lines.push(`<b>${ln}</b>: ` + (nb ? `giọng có sẵn trong game ${nb} câu` : 'chưa có giọng có sẵn trong game') + `; giọng bạn thu ${nr} câu; ` +
      (v ? `giọng của máy: ${esc(v.name)}.` : `máy này chưa có giọng đọc ${ln}.`));
  }
  lines.push('Thứ tự dùng: giọng bạn thu, rồi giọng có sẵn trong game, rồi giọng của máy. Câu nào chưa có giọng thì chỉ hiện chữ ở dưới hình.');
  box.innerHTML = lines.join('<br>');
  const sel = $('selDevVoice');
  if (sel) {
    const vs = langVoices(recLang), v = window.speechSynthesis ? devVoice(recLang) : null;
    sel.innerHTML = vs.length ? vs.map(x => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('') : '<option value="">(máy không có giọng)</option>';
    sel.disabled = !vs.length; if (v) sel.value = v.name;
  }
}
$('selRecLang').onchange = e => { stopRec(true); recLang = e.target.value === 'en' ? 'en' : 'vi'; guide.i = -1; renderVoiceInfo(); renderVoiceList(); };
let rec = null;
function micMsg(t) { const m = $('micInfo'); m.hidden = !t; m.textContent = t || ''; }
async function startRec(id, onSaved) {
  if (rec) { stopRec(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { micMsg('Trình duyệt hoặc ứng dụng này không cho thu âm. Hãy mở trò chơi bằng Safari, Chrome hoặc Edge.'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { micMsg(e && e.name === 'NotFoundError' ? 'Không tìm thấy micro trên máy này.' : 'Micro chưa được cho phép. Nếu trình duyệt vừa hỏi và bạn đã cho phép, hãy thử lại. Trong ứng dụng Claude trên điện thoại, thu âm có thể không dùng được: hãy mở bằng trình duyệt.'); return; }
  micMsg('');
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];
  const mime = types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  let mr;
  try { mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 48000 } : undefined); }
  catch (e) { try { mr = new MediaRecorder(stream); } catch (e2) { stream.getTracks().forEach(t => t.stop()); micMsg('Không thu được âm trên trình duyệt này.'); return; } }
  hush();
  const r = { mr, stream, chunks: [], id, lang: recLang, cancel: false, onSaved };
  rec = r;
  mr.ondataavailable = e => { if (e.data && e.data.size) r.chunks.push(e.data); };
  mr.onstop = () => finishRec(r);
  try { mr.start(); } catch (e) { stream.getTracks().forEach(t => t.stop()); rec = null; micMsg('Không bắt đầu thu được.'); return; }
  r.timer = setTimeout(() => stopRec(), 5000);
  renderVoiceList();
}
function stopRec(cancel) {
  if (!rec) return;
  const r = rec; r.cancel = !!cancel; clearTimeout(r.timer);
  try { if (r.mr.state !== 'inactive') r.mr.stop(); else finishRec(r); } catch (e) { finishRec(r); }
}
function finishRec(r) {
  if (r.finished) return; r.finished = true;
  try { r.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  if (rec === r) rec = null;
  if (r.cancel || !r.chunks.length) { renderVoiceList(); return; }
  const blob = new Blob(r.chunks, { type: r.mr.mimeType || r.chunks[0].type || 'audio/webm' });
  if (blob.size > 400000) { micMsg('Đoạn thu quá dài, hãy thu lại ngắn hơn.'); renderVoiceList(); return; }
  const fr = new FileReader();
  fr.onload = () => {
    const k = recKey(r.lang, r.id);
    if (!store.set(k, fr.result)) { micMsg('Bộ nhớ của trình duyệt đã đầy, không lưu được đoạn này.'); renderVoiceList(); return; }
    recIndex.add(k); recCache.delete(k);
    renderVoiceList(); renderVoiceInfo();
    if (r.onSaved) r.onSaved(); else say([[r.lang, [r.id]]]);
  };
  fr.readAsDataURL(blob);
}
const guide = { i: -1 };
function renderGuide() {
  const ids = recIds(); if (!$('gText')) return;
  if (guide.i < 0) { const k = ids.findIndex(id => !hasRec(recLang, id)); guide.i = k < 0 ? 0 : k; }
  guide.i = clamp(guide.i, 0, ids.length - 1);
  const id = ids[guide.i], n = ids.filter(x => hasRec(recLang, x)).length;
  const recing = rec && rec.id === id;
  $('gPos').textContent = `Câu ${guide.i + 1}/${ids.length} · đã thu ${n}/${ids.length}` + (hasRec(recLang, id) ? ' · câu này đã có giọng bạn' : '');
  $('gText').textContent = lineText(id, recLang);
  $('gNote').textContent = (recLang === 'vi' && LINES[id].note) || '';
  const b = $('gRec'); b.className = 'btn big ' + (recing ? 'recing' : 'rec');
  b.innerHTML = (recing ? ICON.stop + ' Dừng' : ICON.mic + (hasRec(recLang, id) ? ' Thu lại' : ' Thu'));
  $('gPrev').disabled = guide.i === 0; $('gNext').disabled = guide.i >= ids.length - 1;
}
$('gRec').onclick = () => {
  audio();
  const ids = recIds(), id = ids[guide.i];
  if (rec) { stopRec(); return; }
  startRec(id, async () => {
    await say([[recLang, [id]]]);
    const rest = ids.findIndex((x, j) => j > guide.i && !hasRec(recLang, x));
    if (rest >= 0) guide.i = rest;
    renderGuide();
  });
};
$('gPlay').onclick = () => { audio(); say([[recLang, [recIds()[guide.i]]]]); };
$('gPrev').onclick = () => { stopRec(true); guide.i--; renderGuide(); };
$('gNext').onclick = () => { stopRec(true); guide.i++; renderGuide(); };
function renderVoiceList() {
  const box = $('voiceList'); if (!box) return; box.innerHTML = '';
  renderGuide();
  const lang = recLang;
  recIds().forEach(id => {
    const text = lineText(id, lang); if (!text) return;
    const has = hasRec(lang, id), recing = rec && rec.id === id && rec.lang === lang;
    const r = el('div', 'vrow', box);
    el('span', 'st' + (has ? ' ok' : hasBundle(lang, id) ? ' bundle' : ''), r);
    const t = el('div', 't', r); t.textContent = text; if (LINES[id].note && lang === 'vi') el('small', '', t).textContent = LINES[id].note;
    const pb = el('button', 'btn', r); pb.innerHTML = ICON.play; pb.setAttribute('aria-label', 'Nghe thử'); pb.onclick = () => { audio(); say([[lang, [id]]]); };
    const rb = el('button', 'btn ' + (recing ? 'recing' : 'rec'), r); rb.innerHTML = recing ? ICON.stop : ICON.mic; rb.setAttribute('aria-label', recing ? 'Dừng thu' : 'Thu giọng');
    rb.onclick = () => { audio(); if (recing) stopRec(); else startRec(id); };
    t.onclick = () => { guide.i = recIds().indexOf(id); renderGuide(); if ($('guide').scrollIntoView) $('guide').scrollIntoView({ block: 'nearest' }); };
    if (has) { const db = el('button', 'btn', r); db.innerHTML = ICON.trash; db.setAttribute('aria-label', 'Xoá đoạn thu'); db.onclick = () => { const k = recKey(lang, id); store.del(k); recIndex.delete(k); recCache.delete(k); renderVoiceList(); renderVoiceInfo(); }; }
  });
}
$('voiceClear').onclick = () => askInline($('voiceAsk'), 'Xoá hết giọng đã thu cho ngôn ngữ này?', 'Xoá hết', () => {
  Object.keys(LINES).forEach(id => { const k = recKey(recLang, id); store.del(k); recIndex.delete(k); recCache.delete(k); });
  renderVoiceList(); renderVoiceInfo(); guide.i = -1; renderGuide();
});
/* face photo (circle crop) */
const faceEd = { img: null, scale: 1, ox: 0, oy: 0, pts: new Map() };
function drawFaceEditor() {
  const cv = $('faceCv'), c = cv.getContext('2d'), S = cv.width, R = S * 0.4;
  c.clearRect(0, 0, S, S); c.fillStyle = '#e9eef3'; c.fillRect(0, 0, S, S);
  if (faceEd.img) {
    const im = faceEd.img, w = im.width * faceEd.scale, h = im.height * faceEd.scale;
    c.drawImage(im, S / 2 - w / 2 + faceEd.ox, S / 2 - h / 2 + faceEd.oy, w, h);
    c.fillStyle = 'rgba(20,30,45,.55)'; c.beginPath(); c.rect(0, 0, S, S); c.arc(S / 2, S / 2, R, 0, 7, true); c.fill('evenodd');
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(S / 2, S / 2, R, 0, 7); c.stroke();
  } else {
    const f = faceImg;
    if (f) { c.save(); c.beginPath(); c.arc(S / 2, S / 2, R, 0, 7); c.clip(); c.drawImage(f, S / 2 - R, S / 2 - R, R * 2, R * 2); c.restore(); }
    c.fillStyle = '#5f6f88'; c.font = '28px sans-serif'; c.textAlign = 'center';
    c.fillText(f ? 'Ảnh đang dùng' : 'Chưa có ảnh', S / 2, f ? S - 20 : S / 2);
  }
}
$('faceFile').onchange = e => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f || !/^image\//.test(f.type)) { $('faceMsg').textContent = f ? 'File này không phải ảnh.' : ''; return; }
  const fr = new FileReader();
  fr.onload = () => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1200 / Math.max(im.width, im.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      faceEd.img = cv; const S = $('faceCv').width;
      faceEd.scale = (S * 0.8) / Math.min(cv.width, cv.height); faceEd.ox = 0; faceEd.oy = 0;
      $('faceZoom').min = (faceEd.scale * 0.4).toFixed(3); $('faceZoom').max = (faceEd.scale * 5).toFixed(3); $('faceZoom').value = faceEd.scale;
      $('faceSave').disabled = false; $('faceMsg').textContent = 'Kéo ảnh cho mặt bé vào giữa vòng tròn.';
      drawFaceEditor();
    };
    im.onerror = () => { $('faceMsg').textContent = 'Không mở được ảnh này.'; };
    im.src = fr.result;
  };
  fr.readAsDataURL(f);
};
(function faceDrag() {
  const cv = $('faceCv');
  const k = () => cv.width / (cv.getBoundingClientRect().width || cv.width);
  cv.addEventListener('pointerdown', e => { if (!faceEd.img) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} faceEd.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  cv.addEventListener('pointermove', e => {
    if (!faceEd.img || !faceEd.pts.has(e.pointerId)) return;
    const prev = faceEd.pts.get(e.pointerId);
    if (faceEd.pts.size === 1) { faceEd.ox += (e.clientX - prev.x) * k(); faceEd.oy += (e.clientY - prev.y) * k(); }
    else if (faceEd.pts.size === 2) {
      const other = [...faceEd.pts.entries()].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (d0 > 10) setZoom(faceEd.scale * d1 / d0);
    }
    faceEd.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); drawFaceEditor();
  });
  ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => faceEd.pts.delete(e.pointerId)));
  cv.addEventListener('wheel', e => { if (!faceEd.img) return; e.preventDefault(); setZoom(faceEd.scale * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); drawFaceEditor(); }, { passive: false });
})();
function setZoom(s) { const z = $('faceZoom'); faceEd.scale = clamp(s, +z.min, +z.max); z.value = faceEd.scale; }
$('faceZoom').oninput = e => { setZoom(+e.target.value); drawFaceEditor(); };
$('faceSave').onclick = () => {
  if (!faceEd.img) return;
  const S = $('faceCv').width, R = S * 0.4, O = 256, k = O / (2 * R);
  const out = document.createElement('canvas'); out.width = out.height = O;
  const c = out.getContext('2d'); c.beginPath(); c.arc(O / 2, O / 2, O / 2, 0, 7); c.clip();
  const im = faceEd.img, w = im.width * faceEd.scale * k, h = im.height * faceEd.scale * k;
  c.drawImage(im, O / 2 - w / 2 + faceEd.ox * k, O / 2 - h / 2 + faceEd.oy * k, w, h);
  let url = out.toDataURL('image/png');
  if (url.length > 300000) url = out.toDataURL('image/jpeg', 0.85);
  if (!store.set(faceKey(), url)) { $('faceMsg').textContent = 'Bộ nhớ trình duyệt đã đầy, chưa lưu được.'; return; }
  faceEd.img = null; $('faceSave').disabled = true; $('faceMsg').textContent = 'Đã lưu. Sóc Con giờ mang mặt của bé.';
  loadFace(); setTimeout(() => { drawFaceEditor(); renderKidList(); }, 100);
};
$('faceDel').onclick = () => { store.del(faceKey()); faceImg = null; faceEd.img = null; $('faceSave').disabled = true; $('faceMsg').textContent = 'Đã xoá ảnh.'; drawFaceEditor(); renderKidList(); };

/* ================= boot ================= */
let rsT = 0;
window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(drawBG, 250); });
drawBG(); loadFace(); renderKids(); renderTopics(); loadManifest();
requestAnimationFrame(frame);
if (TEST) window.__tt = { G, REW, BUNDLE, LINES, TRACE, profiles, get save() { return save; }, say, show, startTopic, startRound, buildPlan, switchKid, openParent, closeParent, startRec, stopRec, expand, music, setMusic, recIndex, renderVoiceInfo, loadManifest };
}
