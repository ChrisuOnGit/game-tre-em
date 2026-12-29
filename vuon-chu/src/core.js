// Vườn Chữ – phần lõi dùng chung: đọc dữ liệu, lưu tiến độ, ôn tập ngắt quãng,
// dấu thanh tiếng Việt, giọng đọc, âm thanh và tạo câu hỏi.
(function () {
  'use strict';
  const VC = (window.VC = window.VC || {});
  const nfc = (s) => String(s).normalize('NFC');
  VC.nfc = nfc;
  VC.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  VC.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  VC.pick = (a, n) => VC.shuffle(a).slice(0, n);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  VC.today = today;
  const dayNum = (s) => Math.round(new Date(s + 'T12:00:00').getTime() / 86400000);

  // ---------- Dữ liệu ----------
  function parseTopic(t, lang, grade) {
    const raw = t.type === 'sent' ? t.items.split(';') : t.items.split(',');
    const items = raw.map((r) => {
      r = nfc(r.trim());
      if (t.type === 'pic') {
        const sp = r.indexOf(' ');
        const e = r.slice(0, sp); let rest = r.slice(sp + 1); let m = '';
        if (rest.includes('=')) { [rest, m] = rest.split('='); }
        return { k: lang + ':' + rest, e, w: rest, m };
      }
      if (t.type === 'rel') { const [a, b] = r.split('~'); return { k: lang + ':' + t.rel + ':' + a + '~' + b, a, b }; }
      if (t.type === 'sent') { const [s, a, d] = r.split('|'); return { k: lang + ':s:' + s, s, a, d: d.split(',') }; }
      if (t.type === 'sort') { const [w, c] = r.split('|'); return { k: lang + ':c:' + w, w, c: +c }; }
      return null;
    });
    return Object.assign({}, t, { lang, grade, items });
  }
  VC.topics = {};
  VC.topicList = (lang, grade) => VC.topics[lang + grade] || [];
  for (const lang of ['vi', 'en']) for (let g = 1; g <= 5; g++) {
    VC.topics[lang + g] = (window.VC_DATA[lang].grades[g] || []).map((t) => parseTopic(t, lang, g));
  }
  VC.topicById = (id) => { for (const k in VC.topics) for (const t of VC.topics[k]) if (t.id === id) return t; return null; };

  // ---------- Lưu trữ ----------
  const KEY = 'vuonchu.v1';
  const AVATARS = ['🐰', '🐱', '🐶', '🐼', '🐸', '🦊', '🐻', '🐯', '🐧', '🦄', '🐢', '🐝'];
  VC.AVATARS = AVATARS;
  const newProfile = (name, avatar) => ({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name || 'Bé', avatar: avatar || '🐰', lang: 'vi', grade: { vi: 1, en: 1 }, srs: {}, stars: 0, days: {}, lessons: {}, created: today(), diff: 'n', season: 'auto', decor: true, audio: { master: 0.8, music: 0.45, fx: 0.8, voice: 1, amb: 0.35, mute: false } });
  let store = null;
  function blank() { const p = newProfile('Bé 1', '🐰'); return { v: 1, profiles: [p], current: p.id, settings: { voice: 'auto', rate: 0.9, fx: true, perLesson: 8, goal: 2 } }; }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.profiles && s.profiles.length) return fix(s); } catch (e) { /* bộ nhớ không dùng được */ }
    return blank();
  }
  function fix(s) {
    const b = blank();
    s.settings = Object.assign(b.settings, s.settings || {});
    s.profiles.forEach((p) => { const d = newProfile(p.name, p.avatar); Object.assign(p, Object.assign(d, p)); p.grade = Object.assign({ vi: 1, en: 1 }, p.grade); p.audio = Object.assign({}, d.audio, p.audio); if (!['d', 'n', 'k'].includes(p.diff)) p.diff = 'n'; if (!['auto', 'xuan', 'ha', 'thu', 'dong'].includes(p.season)) p.season = 'auto'; for (const k in p.audio) if (k !== 'mute') p.audio[k] = Math.max(0, Math.min(1, +p.audio[k] || 0)); p.audio.mute = !!p.audio.mute; });
    if (!s.profiles.find((p) => p.id === s.current)) s.current = s.profiles[0].id;
    return s;
  }
  VC.save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch (e) { return false; } };
  VC.store = () => store;
  VC.me = () => store.profiles.find((p) => p.id === store.current);
  VC.settings = () => store.settings;
  VC.addProfile = (name, avatar) => { const p = newProfile(name, avatar); store.profiles.push(p); store.current = p.id; VC.save(); return p; };
  VC.switchProfile = (id) => { store.current = id; VC.save(); };
  VC.deleteProfile = (id) => {
    store.profiles = store.profiles.filter((p) => p.id !== id);
    if (!store.profiles.length) store.profiles.push(newProfile('Bé 1', '🐰'));
    if (!store.profiles.find((p) => p.id === store.current)) store.current = store.profiles[0].id;
    VC.save();
  };
  VC.resetProfile = (id) => { const p = store.profiles.find((x) => x.id === id); if (p) { p.srs = {}; p.stars = 0; p.days = {}; p.lessons = {}; VC.save(); } };
  // Mã chuyển tiến độ: chép sang máy khác (điện thoại ↔ máy tính)
  VC.exportCode = (id, withFace) => {
    const p = store.profiles.find((x) => x.id === id) || VC.me();
    const face = withFace && VC.faceOf ? VC.faceOf(p.id) : null;
    const json = JSON.stringify(face ? { vc: 1, p, face } : { vc: 1, p });
    return 'VUONCHU1:' + btoa(unescape(encodeURIComponent(json)));
  };
  VC.importCode = (code) => {
    code = String(code || '').trim().replace(/\s+/g, '');
    if (code.startsWith('{')) { try { const j = JSON.parse(code); if (j && j.code) code = String(j.code).replace(/\s+/g, ''); } catch (e) { /* không phải tệp sao lưu */ } }
    if (!code.startsWith('VUONCHU1:')) throw new Error('Mã không đúng. Mã phải bắt đầu bằng VUONCHU1:');
    const obj = JSON.parse(decodeURIComponent(escape(atob(code.slice(9)))));
    if (!obj || !obj.p || typeof obj.p !== 'object') throw new Error('Mã không đọc được.');
    const p = Object.assign(newProfile(), obj.p);
    p.id = newProfile().id; // luôn thêm thành hồ sơ mới, không ghi đè
    p.name = String(p.name || 'Bé').slice(0, 24);
    p.avatar = AVATARS.includes(p.avatar) ? p.avatar : '🐰';
    store.profiles.push(fix({ profiles: [p], current: p.id }).profiles[0]);
    store.current = p.id; VC.save();
    const f = obj.face; if (f && VC.setFace && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(f.img || '') && f.img.length < 600000) VC.setFace(p.id, { img: f.img, dx: Math.max(-20, Math.min(20, +f.dx || 0)), dy: Math.max(-20, Math.min(20, +f.dy || 0)), scale: Math.max(0.4, Math.min(2.5, +f.scale || 1)) });
    return p;
  };

  // ---------- Ôn tập ngắt quãng (5 hộp) ----------
  const GAP = [0, 1, 2, 4, 7, 14];
  VC.card = (k) => VC.me().srs[k] || null;
  VC.mark = (k, ok) => {
    const me = VC.me(); const c = me.srs[k] || { b: 0, due: today(), ok: 0, bad: 0, seen: 0 };
    c.seen++; if (ok) { c.ok++; c.b = Math.min(5, c.b + 1); } else { c.bad++; c.b = 0; }
    const d = new Date(); d.setDate(d.getDate() + GAP[c.b]);
    c.due = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    c.last = today(); me.srs[k] = c;
    const day = (me.days[today()] = me.days[today()] || { q: 0, ok: 0, l: 0 }); day.q++; if (ok) day.ok++;
  };
  VC.isDue = (k) => { const c = VC.card(k); return !c || dayNum(c.due) <= dayNum(today()); };
  // Mức cây của một chủ đề: 0 (hạt) đến 5 (cây có quả)
  VC.topicStage = (t) => {
    let s = 0; for (const it of t.items) { const c = VC.card(it.k); s += c ? Math.min(c.b, 4) : 0; }
    return Math.min(5, Math.round((5 * s) / (4 * t.items.length)) + (s > 0 ? 0 : 0));
  };
  VC.topicSeen = (t) => t.items.filter((it) => VC.card(it.k)).length;
  VC.chooseItems = (t, n) => {
    const due = [], fresh = [], rest = [];
    for (const it of t.items) { const c = VC.card(it.k); if (!c) fresh.push(it); else if (VC.isDue(it.k)) due.push(it); else rest.push(it); }
    due.sort((a, b) => VC.card(a.k).b - VC.card(b.k).b);
    return [...due, ...VC.shuffle(fresh), ...VC.shuffle(rest)].slice(0, n);
  };
  VC.nextTopic = (lang, grade) => {
    const list = VC.topicList(lang, grade); let best = null, score = -1;
    for (const t of list) {
      const due = t.items.filter((it) => VC.card(it.k) && VC.isDue(it.k)).length;
      const fresh = t.items.filter((it) => !VC.card(it.k)).length;
      const sc = due * 3 + fresh + Math.random();
      if (sc > score) { score = sc; best = t; }
    }
    return best;
  };

  // ---------- Dấu thanh tiếng Việt ----------
  const TONES = ['', '\u0301', '\u0300', '\u0309', '\u0303', '\u0323']; // ngang, sắc, huyền, hỏi, ngã, nặng
  VC.TONE_NAMES = ['ngang', 'sắc', 'huyền', 'hỏi', 'ngã', 'nặng'];
  const TONE_RE = /[\u0300\u0301\u0303\u0309\u0323]/g;
  VC.stripTone = (s) => nfc(s.normalize('NFD').replace(TONE_RE, ''));
  VC.toneOf = (s) => { const d = s.normalize('NFD'); for (let i = 1; i < TONES.length; i++) if (d.includes(TONES[i])) return i; return 0; };
  const VOW = 'aăâeêioôơuưy';
  VC.applyTone = (syl, t) => {
    const base = VC.stripTone(syl); const lo = base.toLowerCase(); const ch = [...base]; const lc = [...lo];
    let start = 0;
    if (lo.startsWith('qu')) start = 2; else if (lo.startsWith('gi') && VOW.includes(lc[2] || '')) start = 2;
    const pos = [];
    for (let i = start; i < lc.length; i++) { if (VOW.includes(lc[i])) pos.push(i); else if (pos.length) break; }
    if (!pos.length) { if (start === 2 && lo.startsWith('gi')) pos.push(1); else return base; }
    let at;
    const mod = pos.filter((i) => 'ăâêôơư'.includes(lc[i]));
    if (mod.length) at = mod.find((i) => lc[i] === 'ơ') ?? mod[mod.length - 1];
    else if (pos.length === 1) at = pos[0];
    else if (pos[pos.length - 1] < lc.length - 1) at = pos[pos.length - 1];
    else if (pos.length === 3) at = pos[1];
    else { const pair = lc[pos[0]] + lc[pos[1]]; at = ['oa', 'oe', 'uy'].includes(pair) ? pos[1] : pos[0]; }
    ch[at] = ch[at] + TONES[t];
    return nfc(ch.join(''));
  };
  // Phụ âm đầu và các cặp dễ lẫn
  const INITIALS = ['ngh', 'ng', 'nh', 'ch', 'tr', 'th', 'ph', 'kh', 'gh', 'gi', 'qu', 'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'r', 's', 't', 'v', 'x'];
  const CONFUSE = [['tr', 'ch'], ['s', 'x'], ['d', 'gi', 'r'], ['l', 'n'], ['c', 'k', 'q'], ['g', 'gh'], ['ng', 'ngh'], ['v', 'd'], ['b', 'v']];
  VC.splitInitial = (syl) => { const lo = syl.toLowerCase(); for (const i of INITIALS) if (lo.startsWith(i) && lo.length > i.length) { if (i === 'gi' && !VOW.includes(VC.stripTone(lo)[2] || '')) continue; return [syl.slice(0, i.length), syl.slice(i.length)]; } return ['', syl]; };
  VC.confusables = (ini) => { const out = new Set(); for (const g of CONFUSE) if (g.includes(ini)) g.forEach((x) => x !== ini && out.add(x)); return [...out]; };
  VC.INITIALS = INITIALS;

  VC.fx = () => {}; // sound.js thay bằng âm thanh thật

  // ---------- Giọng đọc ----------
  // Ưu tiên giọng của bố (các đoạn ghi sẵn trong assets/voice, tạo bằng VieNeu-TTS); câu nào chưa có thì dùng giọng có sẵn trên máy.
  const VPk = () => window.VP || null;
  const voiceFor = (lang) => {
    try { const vs = speechSynthesis.getVoices(); const want = lang === 'vi' ? 'vi' : 'en';
      return vs.find((v) => v.lang && v.lang.toLowerCase().startsWith(want) && /premium|enhanced|natural/i.test(v.name)) || vs.find((v) => v.lang && v.lang.toLowerCase().startsWith(want)) || null; } catch (e) { return null; }
  };
  try { speechSynthesis.onvoiceschanged = () => VC.onVoices && VC.onVoices(); } catch (e) { /* không có */ }
  const mode = () => { const m = store.settings.voice; return m === 'claude' ? 'auto' : m; };
  VC.voiceInfo = (lang) => ({ device: !!voiceFor(lang), pack: !!(VPk() && VPk().count(lang)) });
  VC.canSpeak = (lang) => { const m = mode(); if (m === 'off') return false; if (m === 'device') return !!voiceFor(lang); return !!voiceFor(lang) || VC.voiceInfo(lang).pack; };
  function speakDevice(text, lang) {
    const v = voiceFor(lang); if (!v) return;
    const rate = store.settings.rate || 0.9;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = lang === 'vi' ? rate : rate * 0.95; u.volume = VC.voiceVolume ? VC.voiceVolume() : 1; if (!u.volume) return; speechSynthesis.speak(u); } catch (e) { /* không đọc được */ }
  }
  // Đọc một câu; trả về sau khi đọc xong (với giọng ghi sẵn)
  VC.speak = async (text, lang) => {
    const m = mode(); if (m === 'off' || !text) return;
    const vp = VPk();
    if (m !== 'device' && vp && vp.has(lang, text)) {
      try { speechSynthesis.cancel(); } catch (e) { /* không có */ }
      if (await vp.play(lang, text)) return;
    }
    speakDevice(text, lang);
  };
  // Đọc nhiều câu nối nhau; câu nào không có giọng ghi sẵn thì bỏ qua (riêng câu đầu vẫn dùng giọng máy)
  VC.speakSeq = async (lang, texts) => {
    const vp = VPk();
    for (let i = 0; i < texts.length; i++) {
      const t = texts[i]; if (!t) continue;
      if (i === 0 || (mode() !== 'device' && vp && vp.has(lang, t))) await VC.speak(t, lang);
    }
  };
  VC.hush = () => { const vp = VPk(); if (vp) vp.stop(); try { speechSynthesis.cancel(); } catch (e) { /* không có */ } };

  // ---------- Tạo câu hỏi ----------
  // Mỗi câu hỏi: { kind, item, topic, ... }. Giao diện vẽ theo kind.
  const syls = (w) => w.split(/\s+/);
  function picKinds(t, edition) {
    const g = t.grade;
    if (t.lang === 'vi') {
      const k = ['listen', 'read', 'missing'];
      if (g === 1) k.push('tone'); else k.push('build');
      if (edition === 'desktop' && g >= 2) k.push('type');
      return k;
    }
    if (g <= 2) return g === 1 ? ['listen', 'read', 'listen'] : ['listen', 'read', 'missing'];
    const k = ['listen', 'build', 'missing', 'read'];
    if (edition === 'desktop') k.push('type');
    return k;
  }
  const DF = () => ({ d: 0, n: 1, k: 2 }[(VC.me() || {}).diff] ?? 1);
  function others(t, it, n, field) { return VC.pick(t.items.filter((x) => x !== it && x[field] !== it[field]), n); }
  function makePic(t, it, kind) {
    const q = { kind, item: it, topic: t, lang: t.lang };
    if (kind === 'listen' || kind === 'read') { q.choices = VC.shuffle([it, ...others(t, it, [2, 3, 5][DF()], 'e')]); return q; }
    if (kind === 'tone') {
      const s = syls(it.w); if (s.length !== 1) return makePic(t, it, 'read');
      const right = VC.toneOf(it.w); const opts = VC.shuffle([right, ...VC.pick([0, 1, 2, 3, 4, 5].filter((x) => x !== right), [2, 3, 5][DF()])]);
      q.base = VC.stripTone(it.w); q.opts = opts.map((x) => ({ t: x, s: VC.applyTone(it.w, x) })); q.right = right; return q;
    }
    if (kind === 'missing') {
      if (t.lang === 'vi') {
        const s = syls(it.w); const idx = VC.shuffle(s.map((_, i) => i)).find((i) => VC.splitInitial(s[i])[0]);
        if (idx === undefined) return makePic(t, it, 'read');
        const [ini, rest] = VC.splitInitial(s[idx]); const lo = ini.toLowerCase();
        const nd = [1, 2, 3][DF()]; let d = VC.confusables(lo); if (d.length < nd) d = d.concat(VC.pick(INITIALS.filter((x) => x !== lo && !d.includes(x)), nd - d.length));
        q.parts = { before: s.slice(0, idx).join(' '), rest, after: s.slice(idx + 1).join(' '), upper: ini !== lo };
        q.answer = lo; q.opts = VC.shuffle([lo, ...VC.pick(d, nd)]); return q;
      }
      const w = it.w; const idxs = [...w].map((c, i) => (/[a-z]/i.test(c) ? i : -1)).filter((i) => i >= 0);
      const i = idxs.length > 2 ? VC.pick(idxs.slice(1), 1)[0] : idxs[0]; const c = w[i].toLowerCase();
      const letters = 'abcdefghijklmnoprstuwy'.split('').filter((x) => x !== c);
      q.parts = { before: w.slice(0, i), after: w.slice(i + 1) }; q.answer = c; q.opts = VC.shuffle([c, ...VC.pick(letters, [1, 2, 3][DF()])]); return q;
    }
    if (kind === 'build') {
      if (t.lang === 'vi') {
        const s = syls(it.w); if (s.length < 2) return makePic(t, it, g1fallback(t));
        const extra = []; const pick = VC.pick(s, 2);
        for (const x of pick) { const tn = VC.toneOf(x); const alt = VC.applyTone(x, [1, 2, 0, 1, 3, 2][tn]); if (alt !== x && !s.includes(alt)) extra.push(alt); else { const [ini, rest] = VC.splitInitial(x); const c = VC.confusables(ini.toLowerCase())[0]; if (c && !s.includes(c + rest)) extra.push(c + rest); } }
        q.answer = s; q.tiles = VC.shuffle([...s, ...extra.slice(0, [0, t.grade >= 3 ? 2 : 1, 2][DF()])]); return q;
      }
      const letters = [...it.w.replace(/[^A-Za-z]/g, '').toLowerCase()];
      if (letters.length > 9) return makePic(t, it, 'missing');
      const ne = [0, t.grade >= 4 ? 2 : 0, t.grade >= 4 ? 3 : 2][DF()]; const extra = VC.pick('abcdeghiklmnoprstuy'.split('').filter((x) => !letters.includes(x)), ne);
      q.answer = letters; q.tiles = VC.shuffle([...letters, ...extra]); return q;
    }
    if (kind === 'type') return q;
    return q;
  }
  const g1fallback = () => 'read';
  function makeRel(t, it) {
    // Hỏi theo một trong hai chiều; nhiễu lấy từ các cặp khác trong cùng chủ đề
    const flip = Math.random() < 0.5; const from = flip ? it.b : it.a; const ans = flip ? it.a : it.b;
    const pool = t.items.filter((x) => x !== it).flatMap((x) => [x.a, x.b]).filter((x) => x !== ans && x !== from);
    return { kind: 'rel', item: it, topic: t, lang: t.lang, from, answer: ans, rel: t.rel, opts: VC.shuffle([ans, ...VC.pick(pool, [1, 2, 3][DF()])]) };
  }
  function makeSent(t, it) { return { kind: 'sent', item: it, topic: t, lang: t.lang, answer: it.a, opts: VC.shuffle([it.a, ...(DF() === 0 ? it.d.slice(0, 1) : it.d)]) }; }
  function makeSort(t, it) { return { kind: 'sort', item: it, topic: t, lang: t.lang, cats: t.cats, answer: it.c }; }
  VC.buildLesson = (t, edition) => {
    const n = Math.max(4, Math.min(12, store.settings.perLesson || 8));
    const items = VC.chooseItems(t, t.type === 'pic' ? Math.min(n, t.items.length) : n);
    const qs = [];
    if (t.type === 'pic') {
      const kinds = picKinds(t, edition);
      items.forEach((it, i) => {
        const c = VC.card(it.k); let kind;
        if (!c || c.b === 0) kind = DF() === 2 && t.grade >= 2 ? (t.lang === 'vi' ? 'missing' : 'read') : t.grade <= 2 || t.lang === 'en' ? 'listen' : 'read';
        else kind = kinds[(i + (c.b || 0)) % kinds.length];
        qs.push(makePic(t, it, kind));
      });
      const np = edition === 'desktop' ? [3, 4, 6][DF()] : [3, 3, 4][DF()]; const pairItems = items.length >= 3 ? VC.pick(items, Math.min(np, items.length)) : null;
      if (pairItems) qs.push({ kind: 'pairs', topic: t, lang: t.lang, items: pairItems });
      if (edition === 'desktop' && items.length >= 4 && t.grade >= 2) qs.push({ kind: 'rain', topic: t, lang: t.lang, items: VC.pick(t.items, Math.min(8, t.items.length)) });
    } else if (t.type === 'rel') items.forEach((it) => qs.push(makeRel(t, it)));
    else if (t.type === 'sent') items.forEach((it) => qs.push(makeSent(t, it)));
    else if (t.type === 'sort') items.forEach((it) => qs.push(makeSort(t, it)));
    return qs;
  };
  VC.remake = (q, edition) => {
    if (q.kind === 'rel') return makeRel(q.topic, q.item);
    if (q.kind === 'sent') return makeSent(q.topic, q.item);
    if (q.kind === 'sort') return makeSort(q.topic, q.item);
    return makePic(q.topic, q.item, q.topic.grade <= 2 ? 'listen' : 'read');
  };
  // Lời đọc cho câu hỏi
  VC.sayOf = (q) => {
    if (q.item && q.item.w) return q.item.w;
    if (q.kind === 'sent') return q.item.s.replace('___', q.answer);
    if (q.kind === 'rel') return q.from;
    return '';
  };

  // ---------- Bộ gõ Telex đơn giản (bản máy tính) ----------
  VC.telex = (raw) => raw.split(/(\s+)/).map((w) => (/\s/.test(w) ? w : telexWord(w))).join('');
  function telexWord(w) {
    if (!w) return w; let s = w;
    s = s.replace(/dd/gi, (m) => (m[0] === 'D' ? 'Đ' : 'đ'));
    s = s.replace(/uow/gi, 'ươ').replace(/aa/gi, (m) => (m[0] === 'A' ? 'Â' : 'â')).replace(/ee/gi, (m) => (m[0] === 'E' ? 'Ê' : 'ê')).replace(/oo/gi, (m) => (m[0] === 'O' ? 'Ô' : 'ô'))
      .replace(/aw/gi, (m) => (m[0] === 'A' ? 'Ă' : 'ă')).replace(/ow/gi, (m) => (m[0] === 'O' ? 'Ơ' : 'ơ')).replace(/uw/gi, (m) => (m[0] === 'U' ? 'Ư' : 'ư')).replace(/w/gi, 'ư');
    const chars = [...s]; let first = chars.findIndex((c) => VOW.includes(VC.stripTone(c.toLowerCase())));
    if (first < 0) return s;
    const keys = { s: 1, f: 2, r: 3, x: 4, j: 5, z: 0 }; let tone = -1; const out = [];
    chars.forEach((c, i) => { const lc = c.toLowerCase(); if (i > first && lc in keys) tone = keys[lc]; else out.push(c); });
    let res = out.join('');
    if (tone >= 0) { const parts = res.match(/^([^aăâeêioôơuưyAĂÂEÊIOÔƠUƯY]*)(.*)$/u); res = VC.applyTone(res.toLowerCase(), tone); if (/^[A-ZĐ]/.test(out[0] || '')) res = res[0].toUpperCase() + res.slice(1); void parts; }
    return res;
  }
  VC.sameWord = (a, b) => nfc(a).trim().toLowerCase().replace(/\s+/g, ' ') === nfc(b).trim().toLowerCase().replace(/\s+/g, ' ');

  store = load();
})();
