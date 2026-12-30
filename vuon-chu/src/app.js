// Vườn Chữ – giao diện chung. window.VC_EDITION = 'phone' | 'desktop'.
{
  const VC = window.VC; const ED = window.VC_EDITION || 'phone'; const esc = VC.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const app = document.getElementById('app');
  VC.R = VC.R || {}; // các kiểu câu hỏi
  VC.screens = VC.screens || {};
  VC.edition = ED;
  const T = {
    vi: { listen: 'Nghe và chạm đúng hình', read: 'Chạm vào hình đúng với chữ', tone: 'Chọn dấu đúng', missing: 'Điền chữ còn thiếu', build: 'Ghép thành từ đúng', type: 'Gõ từ này', ant: 'Từ trái nghĩa với', syn: 'Từ cùng nghĩa với', sent: 'Chọn từ điền vào chỗ trống', sort: 'Từ này thuộc nhóm nào?', pairs: 'Lật thẻ, tìm cặp hình và chữ' },
    en: { listen: 'Listen and tap the picture', read: 'Tap the picture for the word', missing: 'Find the missing letter', build: 'Make the word', type: 'Type the word', ant: 'The opposite of', syn: 'Same meaning as', sent: 'Choose the word', pairs: 'Find the pairs' }
  };
  const tr = (lang, k) => (T[lang] && T[lang][k]) || T.vi[k] || k;
  const PRAISE = { vi: ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Hay lắm!', 'Chính xác!'], en: ['Great!', 'Well done!', 'Super!', 'Yes!', 'Good job!'] };
  const TRY = { vi: 'Thử lại nhé, chạm vào ô có viền xanh', en: 'Try again: tap the green one' };

  // ---------- Hình vẽ ----------
  const HUES = [8, 28, 45, 200, 280, 330, 160, 18, 260, 120];
  VC.plant = (stage, n) => {
    const h = HUES[n % HUES.length]; const pet = `hsl(${h} 85% 62%)`; const pet2 = `hsl(${h} 80% 48%)`;
    const st = Math.max(0, Math.min(5, stage)); const top = [92, 74, 58, 44, 34, 30][st];
    let g = `<ellipse cx="60" cy="112" rx="34" ry="6" fill="rgba(0,0,0,.12)"/>`;
    g += `<path d="M34 92h52l-6 22H40z" fill="#c8693f"/><rect x="30" y="86" width="60" height="10" rx="4" fill="#dd7c4f"/>`;
    g += `<ellipse cx="60" cy="88" rx="26" ry="4" fill="#6b4329"/>`;
    if (st === 0) g += `<ellipse cx="60" cy="85" rx="6" ry="4.5" fill="#a87a4a"/><path d="M60 81q2-5 6-6" stroke="#5aa832" stroke-width="2" fill="none"/>`;
    if (st >= 1) g += `<path d="M60 88V${top}" stroke="#3f9a2f" stroke-width="4" stroke-linecap="round"/>`;
    const leaf = (y, dir, s = 1) => `<path d="M60 ${y}q${dir * 14 * s} -12 ${dir * 24 * s} -4q${-dir * 10 * s} 12 ${-dir * 24 * s} 4z" fill="#5ec24a" stroke="#3f9a2f" stroke-width="1.5"/>`;
    if (st >= 1) g += leaf(top + 6, -1, 0.7) + leaf(top + 6, 1, 0.7);
    if (st >= 2) g += leaf(76, -1) + leaf(70, 1);
    if (st >= 3) g += leaf(60, -1, 0.9) + leaf(54, 1, 0.9);
    if (st === 3) g += `<ellipse cx="60" cy="${top - 3}" rx="7" ry="9" fill="${pet2}"/>`;
    if (st >= 4) { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g += `<ellipse cx="${60 + Math.cos(a) * 11}" cy="${top + Math.sin(a) * 11}" rx="8" ry="8" fill="${pet}"/>`; } g += `<circle cx="60" cy="${top}" r="8" fill="#ffc83d"/><circle cx="57" cy="${top - 1}" r="1.4" fill="#5a3b12"/><circle cx="63" cy="${top - 1}" r="1.4" fill="#5a3b12"/><path d="M57 ${top + 3}q3 3 6 0" stroke="#5a3b12" stroke-width="1.4" fill="none"/>`; }
    if (st >= 5) g += `<path d="M28 30l3 6 6 1-5 4 1 6-5-3-6 3 1-6-4-4 6-1z" fill="#ffd84d"/><path d="M92 46l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffd84d"/>`;
    return `<svg viewBox="0 0 120 120" role="img" aria-label="Cây mức ${st}">${g}</svg>`;
  };

  // ---------- Tiện ích ----------
  let toastT = 0;
  VC.toast = (html, cls = '') => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.className = 'toast ' + cls; t.innerHTML = html; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 1800); };
  VC.ask = (msg, yes, no = 'Thôi') => new Promise((res) => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div role="dialog" aria-modal="true"><p>${esc(msg)}</p><div class="btns"><button class="btn" data-a="0">${esc(no)}</button><button class="btn main" data-a="1">${esc(yes)}</button></div></div>`;
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b || e.target === m) { m.remove(); res(b && b.dataset.a === '1'); } });
    document.body.appendChild(m); m.querySelector('[data-a="1"]').focus();
  });
  VC.copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; } };
  const plotGrid = (lang, grade) => VC.topicList(lang, grade).map((t, i) => {
    const seen = VC.topicSeen(t); const st = VC.topicStage(t);
    return `<button class="plot" data-topic="${t.id}" aria-label="${esc(t.name)}">${VC.plant(st, i)}<b>${esc(t.name)}</b><span>Đã học ${seen}/${t.items.length}</span><div class="meter"><i style="width:${Math.round((st / 5) * 100)}%"></i></div></button>`;
  }).join('');

  // ---------- Màn hình chính ----------
  VC.screens.home = () => {
    const me = VC.me(); const lang = me.lang; const g = me.grade[lang];
    const day = me.days[VC.today()] || { l: 0 }; const goal = VC.settings().goal || 2;
    VC.applySeason(); VC.music.play('home');
    app.innerHTML = `
      <div class="bar"><button class="who" data-go="profiles" aria-label="Đổi người chơi"><span class="av">${me.avatar}</span><b>${esc(me.name)}</b></button>
        <span class="stars" aria-label="Số sao">⭐ ${me.stars}</span>
        ${ED === 'desktop' ? '<button class="icon" data-go="parent">Phụ huynh</button><button class="icon" data-go="arcade">Trò chơi</button>' : ''}
        <button class="icon" data-go="settings" aria-label="Cài đặt">⚙️</button></div>
      <div class="hero">${VC.mascot(64)}<div><h1>Vườn Chữ</h1><p>Hôm nay: ${Math.min(day.l || 0, goal)}/${goal} bài${(day.l || 0) >= goal ? ' · Xong mục tiêu!' : ''}</p></div></div>
      <div class="seg" role="group" aria-label="Ngôn ngữ"><button data-lang="vi" aria-pressed="${lang === 'vi'}">Tiếng Việt</button><button data-lang="en" aria-pressed="${lang === 'en'}">English</button></div>
      <div class="grades" role="group" aria-label="Lớp">${[1, 2, 3, 4, 5].map((n) => `<button data-grade="${n}" aria-pressed="${g === n}">Lớp ${n}</button>`).join('')}</div>
      <div class="mini" role="group" aria-label="Độ khó"><span>Độ khó:</span>${[['d', 'Dễ'], ['n', 'Vừa'], ['k', 'Khó']].map(([k, n]) => `<button data-diff="${k}" aria-pressed="${me.diff === k}">${n}</button>`).join('')}<button data-go="face">Ảnh của bé</button></div>
      <button class="go" data-start>▶ Học bài mới <small>khoảng 3 phút</small></button>
      <section class="field"><h2>Vườn của ${esc(me.name)} · ${lang === 'vi' ? 'Tiếng Việt' : 'English'} lớp ${g}</h2><div class="plots">${plotGrid(lang, g)}</div></section>`;
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; VC.fx('tap');
      if (b.dataset.lang) { me.lang = b.dataset.lang; VC.save(); VC.screens.home(); }
      else if (b.dataset.grade) { me.grade[lang] = +b.dataset.grade; VC.save(); VC.screens.home(); }
      else if (b.dataset.diff) { me.diff = b.dataset.diff; VC.save(); VC.screens.home(); }
      else if (b.hasAttribute('data-start')) VC.startLesson(VC.nextTopic(lang, g));
      else if (b.dataset.topic) VC.startLesson(VC.topicById(b.dataset.topic));
      else if (b.dataset.go) VC.screens[b.dataset.go]();
    };
    try { window.scrollTo(0, 0); } catch (e) { /* bỏ qua */ }
    VC.decor(document.getElementById('decor'), ED === 'phone' ? 4 : 7);
  };

  // ---------- Bài học ----------
  let L = null;
  VC.lesson = () => L;
  VC.startLesson = (t, qs) => {
    if (!t) return;
    // iPhone chỉ cho đọc to sau một lần chạm: mở khoá giọng đọc ngay trong lần chạm này
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* không có giọng máy */ }
    L = { t, qs: qs || VC.buildLesson(t, ED), i: 0, first: 0, okFirst: 0, retried: new Set(), streak: 0, best: 0, times: [] };
    VC.music.play('lesson'); VC.music.level(1); VC.decor(document.getElementById('decor'), 2, true);
    VC.showQ();
  };
  VC.showQ = () => {
    const q = L.qs[L.i]; if (!q) return VC.finish();
    q.recorded = false;
    app.onclick = null;
    q.shownAt = Date.now();
    const en = L.t.lang === 'en';
    if (!document.querySelector('.lesson .track')) {
      app.innerHTML = `<div class="lesson"><div class="ltop"><button class="icon" data-quit aria-label="Thoát bài">✕</button>${VC.trackHTML()}</div><div class="lmeta"><span class="note" id="qn"></span><span class="streak" id="stk"></span></div><div class="stage" id="stage"></div></div>`;
      $('[data-quit]').onclick = async () => { VC.music.pause(true); const yes = await VC.ask('Dừng bài này và về vườn?', 'Về vườn', 'Học tiếp'); VC.music.pause(false); if (yes) { VC.hush(); VC.screens.home(); } };
    } else { const st = $('#stage'); st.replaceWith(Object.assign(document.createElement('div'), { className: 'stage', id: 'stage' })); }
    $('#qn').textContent = `${L.i + 1}/${L.qs.length}`;
    $('#stk').textContent = L.streak >= 2 ? (en ? `Combo x${L.streak}` : `Chuỗi ${L.streak}`) : '';
    VC.moveRunner(L.i / L.qs.length, VC.paceOf(L.times), L.t.lang);
    const ctx = { root: $('#stage'), answer: (ok) => answer(q, ok), next: () => { L.i++; VC.showQ(); } };
    (VC.R[q.kind] || VC.R.read)(q, ctx);
  };
  function answer(q, ok) {
    const lang = q.lang;
    if (!q.recorded) {
      q.recorded = true; L.first++;
      if (q.item) VC.mark(q.item.k, ok);
      L.times.push(Date.now() - q.shownAt);
      if (ok) { L.okFirst++; L.streak++; L.best = Math.max(L.best, L.streak); if (VC.isCheerStep(L.streak)) q.cheerMsg = VC.cheer(L.streak, lang); }
      else { L.streak = 0; if (q.item && !L.retried.has(q.item.k)) { L.retried.add(q.item.k); L.qs.push(VC.remake(q, ED)); } }
      VC.music.level(ok ? 1 + (L.streak >= 3) + (L.streak >= 7) : 0);
      VC.moveRunner((L.i + 1) / L.qs.length, VC.paceOf(L.times), lang);
      VC.save();
    }
    if (ok) {
      VC.fx('ok');
      const say = VC.sayOf(q); VC.speakSeq(lang, [say, q.cheerMsg || null]);
      const mean = q.item && q.item.m ? `<small>${esc(q.item.w)} = ${esc(q.item.m)}</small>` : '';
      VC.toast(`${PRAISE[lang === 'en' ? 'en' : 'vi'][Math.floor(Math.random() * 5)]}${mean}`, 'ok');
      setTimeout(() => { if (L && L.qs[L.i] === q) { L.i++; VC.showQ(); } }, mean ? 1500 : 1000);
    } else { VC.fx('bad'); VC.toast(TRY[lang === 'en' ? 'en' : 'vi'], 'bad'); VC.speakSeq(lang, [null, lang === 'en' ? "Not quite, let's try again!" : 'Chưa đúng, mình thử lại nhé!']); }
  }
  VC.finish = () => {
    const me = VC.me(); const pct = L.first ? L.okFirst / L.first : 1; const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : 1;
    me.stars += stars; const d = (me.days[VC.today()] = me.days[VC.today()] || { q: 0, ok: 0, l: 0 }); d.l = (d.l || 0) + 1;
    const prev = me.lessons[L.t.id] || { n: 0, best: 0 }; me.lessons[L.t.id] = { n: prev.n + 1, best: Math.max(prev.best, stars), last: VC.today() };
    VC.save(); VC.fx('win'); VC.music.level(2); VC.moveRunner(1, 'jump', L.t.lang);
    setTimeout(() => VC.speakSeq(L.t.lang, [null, L.t.lang === 'en' ? 'Lesson done! Well done!' : 'Bé học xong bài rồi! Giỏi quá!']), 600);
    const idx = VC.topicList(L.t.lang, L.t.grade).indexOf(L.t);
    app.innerHTML = `<div class="lesson"><div class="done"><div class="st pop">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><h2>${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Cố lên nhé!'}</h2>
      <div class="finish">${VC.mascot(70)}${VC.bee(60)}</div><p>Đúng ngay lần đầu ${L.okFirst}/${L.first} câu${L.best >= 3 ? ` · ${L.t.lang === 'en' ? 'Combo' : 'Chuỗi'} dài nhất ${L.best}` : ''}</p><div style="width:170px" class="pop">${VC.plant(VC.topicStage(L.t), idx)}</div><p class="note">Cây «${esc(L.t.name)}» lớn thêm khi bé học và ôn đều.</p>
      <div class="btns"><button class="btn" data-home>Về vườn</button><button class="btn main" data-more>Học tiếp</button></div></div></div>`;
    $('[data-home]').onclick = () => VC.screens.home();
    $('[data-more]').onclick = () => { const m = VC.me(); VC.startLesson(VC.nextTopic(m.lang, m.grade[m.lang])); };
    $('[data-more]').focus();
  };

  // ---------- Các kiểu câu hỏi ----------
  const head = (q, k, extra = '') => `<div class="ask">${esc(tr(q.lang, k))}${extra}</div>`;
  const sayBtn = (q, text) => VC.canSpeak(q.lang) ? `<button class="say" data-say aria-label="Nghe lại">🔊</button>` : '';
  function bindSay(ctx, q, text) { const b = $('[data-say]', ctx.root); if (b) b.onclick = () => VC.speak(text, q.lang); }
  function choiceGrid(ctx, q, list, render, isRight) {
    const wrap = document.createElement('div'); wrap.className = 'choices';
    wrap.innerHTML = list.map((c, i) => `<button class="choice ${render.cls || ''}" data-i="${i}"${ED === 'desktop' ? ` data-key="Phím ${i + 1}"` : ''} aria-label="Lựa chọn ${i + 1}">${render(c)}</button>`).join('');
    ctx.root.appendChild(wrap);
    const btns = [...wrap.children]; let locked = false;
    wrap.onclick = (e) => {
      const b = e.target.closest('.choice'); if (!b || locked) return; const c = list[+b.dataset.i];
      if (isRight(c)) { locked = true; b.classList.add('ok'); btns.forEach((x) => x !== b && x.classList.add('dim')); ctx.answer(true); }
      else { b.classList.add('bad'); b.disabled = true; setTimeout(() => b.classList.remove('bad'), 400); btns.forEach((x, i) => isRight(list[i]) && x.classList.add('ok')); ctx.answer(false); }
    };
    return wrap;
  }
  VC.choiceGrid = choiceGrid;
  VC.R.listen = (q, ctx) => {
    const speak = VC.canSpeak(q.lang);
    ctx.root.innerHTML = head(q, speak ? 'listen' : 'read') + (speak ? `<button class="say wide" data-say>🔊 Nghe</button>` : `<div class="word">${esc(q.item.w)}</div>`);
    bindSay(ctx, q, q.item.w);
    const r = (c) => c.e; choiceGrid(ctx, q, q.choices, r, (c) => c === q.item);
    if (speak) setTimeout(() => VC.speak(q.item.w, q.lang), 250);
  };
  VC.R.read = (q, ctx) => {
    ctx.root.innerHTML = head(q, 'read') + `<div class="word">${esc(q.item.w)}</div>` + sayBtn(q);
    bindSay(ctx, q, q.item.w);
    choiceGrid(ctx, q, q.choices, (c) => c.e, (c) => c === q.item);
  };
  VC.R.tone = (q, ctx) => {
    ctx.root.innerHTML = head(q, 'tone') + `<div class="big">${q.item.e}</div><div class="word">${esc(q.base)} <span class="note">+ dấu?</span></div>` + sayBtn(q);
    bindSay(ctx, q, q.item.w);
    const r = (o) => `${esc(o.s)}<br><span class="note">${VC.TONE_NAMES[o.t]}</span>`; r.cls = 'txt';
    choiceGrid(ctx, q, q.opts, r, (o) => o.t === q.right);
  };
  VC.R.missing = (q, ctx) => {
    const p = q.parts; const blank = `<span class="blank">?</span>`;
    ctx.root.innerHTML = head(q, 'missing') + `<div class="big">${q.item.e}</div><div class="word">${esc(p.before)}${p.before && q.lang === 'vi' ? ' ' : ''}${blank}${esc(p.rest !== undefined ? p.rest : '')}${q.lang === 'vi' ? (p.after ? ' ' + esc(p.after) : '') : esc(p.after)}</div>` + sayBtn(q);
    bindSay(ctx, q, q.item.w);
    const r = (o) => esc(o); r.cls = 'txt';
    const g = choiceGrid(ctx, q, q.opts, r, (o) => o === q.answer); g.className = 'row3';
  };
  VC.R.build = (q, ctx) => {
    const sep = q.lang === 'vi' ? ' ' : '';
    ctx.root.innerHTML = head(q, 'build') + `<div class="big">${q.item.e}</div>` + sayBtn(q) + `<div class="slots" aria-live="polite"></div><div class="tiles"></div>`;
    bindSay(ctx, q, q.item.w);
    const slots = $('.slots', ctx.root), pool = $('.tiles', ctx.root); const chosen = [];
    pool.innerHTML = q.tiles.map((t, i) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('');
    const redraw = () => { slots.innerHTML = chosen.map((i, k) => `<button class="tile" data-k="${k}">${esc(q.tiles[i])}</button>`).join(''); [...pool.children].forEach((b) => b.classList.toggle('used', chosen.includes(+b.dataset.i))); };
    let busy = false;
    const check = () => {
      if (chosen.length !== q.answer.length) return;
      const got = chosen.map((i) => q.tiles[i]);
      if (got.every((x, k) => x === q.answer[k])) { busy = true; slots.style.background = 'light-dark(#e4f8e8,#173d26)'; ctx.answer(true); }
      else { busy = true; slots.classList.add('choice', 'bad'); ctx.answer(false); setTimeout(() => { slots.classList.remove('choice', 'bad'); chosen.length = 0; redraw(); busy = false; VC.toast(q.lang === 'vi' ? `Từ đúng: ${esc(q.answer.join(sep))}` : `It is: ${esc(q.answer.join(sep))}`, 'bad'); }, 700); }
    };
    pool.onclick = (e) => { const b = e.target.closest('.tile'); if (!b || busy || b.classList.contains('used')) return; VC.fx('tap'); chosen.push(+b.dataset.i); redraw(); check(); };
    slots.onclick = (e) => { const b = e.target.closest('.tile'); if (!b || busy) return; chosen.splice(+b.dataset.k, 1); redraw(); };
    VC.R.build.keys = (key) => { const i = q.tiles.findIndex((t, k) => !chosen.includes(k) && t.toLowerCase() === key.toLowerCase()); if (i >= 0) pool.children[i].click(); else if (key === 'Backspace' && chosen.length) { chosen.pop(); redraw(); } };
  };
  VC.R.rel = (q, ctx) => {
    ctx.root.innerHTML = head(q, q.rel) + `<div class="word">«${esc(q.from)}»</div>` + sayBtn(q);
    bindSay(ctx, q, q.from);
    const r = (o) => esc(o); r.cls = 'txt';
    const g = choiceGrid(ctx, q, q.opts, r, (o) => o === q.answer); g.style.gridTemplateColumns = '1fr';
  };
  VC.R.sent = (q, ctx) => {
    const [a, b] = q.item.s.split('___');
    ctx.root.innerHTML = head(q, 'sent') + `<div class="sent">${esc(a)}<span class="blank">?</span>${esc(b || '')}</div>`;
    const r = (o) => esc(o); r.cls = 'txt';
    const g = choiceGrid(ctx, q, q.opts, r, (o) => o === q.answer); g.style.gridTemplateColumns = '1fr';
  };
  VC.R.sort = (q, ctx) => {
    ctx.root.innerHTML = head(q, 'sort') + `<div class="word">${esc(q.item.w)}</div>` + sayBtn(q);
    bindSay(ctx, q, q.item.w);
    const r = (o) => esc(o); r.cls = 'txt';
    const g = choiceGrid(ctx, q, q.cats, r, (o) => q.cats.indexOf(o) === q.answer); g.style.gridTemplateColumns = '1fr';
  };
  VC.R.pairs = (q, ctx) => {
    const cards = VC.shuffle(q.items.flatMap((it, i) => [{ i, t: 'e', v: it.e }, { i, t: 'w', v: it.w }]));
    ctx.root.innerHTML = head(q, 'pairs') + `<div class="memo" style="grid-template-columns:repeat(${cards.length > 6 ? 4 : 3},minmax(0,1fr))"></div>`;
    const memo = $('.memo', ctx.root);
    memo.innerHTML = cards.map((c, k) => `<button class="mcard ${c.t}" data-k="${k}" aria-label="Thẻ ${k + 1}">${esc(c.v)}</button>`).join('');
    let open = [], found = 0, lock = false;
    memo.onclick = (e) => {
      const b = e.target.closest('.mcard'); if (!b || lock || b.classList.contains('open') || b.classList.contains('done')) return;
      VC.fx('tap'); b.classList.add('open'); const c = cards[+b.dataset.k]; open.push([b, c]);
      if (c.t === 'w') VC.speak(c.v, q.lang);
      if (open.length === 2) {
        const [[b1, c1], [b2, c2]] = open; open = [];
        if (c1.i === c2.i && c1.t !== c2.t) { b1.classList.add('done'); b2.classList.add('done'); found++; VC.fx('ok');
          if (found === q.items.length) { VC.toast(q.lang === 'en' ? 'All pairs!' : 'Tìm đủ các cặp rồi!', 'ok'); setTimeout(ctx.next, 1100); } }
        else { lock = true; setTimeout(() => { b1.classList.remove('open'); b2.classList.remove('open'); lock = false; }, 800); }
      }
    };
  };

  // Phím tắt (hữu ích trên máy tính, vô hại trên điện thoại)
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select')) return;
    const st = $('#stage'); if (!st) return;
    if (e.key === ' ') { const s = $('[data-say]', st); if (s) { e.preventDefault(); s.click(); } return; }
    if ($('.tiles', st) && VC.R.build.keys) { if (e.key.length === 1 || e.key === 'Backspace') { VC.R.build.keys(e.key); e.preventDefault(); } return; }
    const n = +e.key; if (n >= 1 && n <= 6) { const opts = st.querySelectorAll('.choice:not([disabled])'); const all = st.querySelectorAll('.choices>.choice,.row3>.choice'); if (all[n - 1] && !all[n - 1].disabled) all[n - 1].click(); void opts; }
    if (e.key === 'Escape') { const q = $('[data-quit]'); if (q) q.click(); }
  });

  // ---------- Hồ sơ ----------
  VC.screens.profiles = () => {
    const s = VC.store();
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Vườn</button></div><div class="page"><h2>Ai đang chơi?</h2>
      <div class="list">${s.profiles.map((p) => { const n = Object.keys(p.srs).length; return `<div class="prow" aria-current="${p.id === s.current}"><span class="av">${p.avatar}</span><div class="nm"><b>${esc(p.name)}</b><small>⭐ ${p.stars} · ${n} từ đã học</small></div><button class="btn" data-use="${p.id}">${p.id === s.current ? 'Đang chơi' : 'Chọn'}</button><button class="icon" data-edit="${p.id}" aria-label="Sửa hồ sơ">✎</button></div>`; }).join('')}</div>
      <h3>Thêm bé mới</h3><div class="opt"><input id="nn" maxlength="24" placeholder="Tên của bé" aria-label="Tên của bé"><button class="btn main" data-add>Thêm</button></div>
      <div class="avs" id="avs">${VC.AVATARS.map((a, i) => `<button data-av="${a}" aria-pressed="${i === 0}" aria-label="Hình ${a}">${a}</button>`).join('')}</div>
      <h3>Chuyển tiến độ sang máy khác</h3><p class="note">Bản điện thoại và bản máy tính lưu riêng trên từng máy. Chép mã của bé ở máy này rồi dán vào ô bên dưới ở máy kia. Tiến độ được thêm thành một hồ sơ mới.</p>
      <div class="opt"><label for="wf">Kèm ảnh mặt của bé</label><input id="wf" type="checkbox" style="width:28px;height:28px"></div>
      <div class="btns" style="justify-content:flex-start"><button class="btn" data-export>Lấy mã của ${esc(VC.me().name)}</button><button class="btn" data-file hidden>Lưu tệp sao lưu</button></div>
      <textarea id="code" placeholder="Dán mã VUONCHU1:… vào đây" aria-label="Mã chuyển tiến độ"></textarea>
      <div class="btns" style="justify-content:flex-start;margin-top:8px"><button class="btn" data-import>Thêm từ mã</button><label class="btn" for="bf">Mở tệp sao lưu</label><input id="bf" type="file" accept=".json,application/json,text/plain" hidden></div></div>`;
    let dl = null; (async () => { try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; } const fb = $('[data-file]'); if (dl && fb) fb.hidden = false; })();
    $('#bf').onchange = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 2e6) return VC.toast('Tệp quá lớn, không phải tệp sao lưu của Vườn Chữ', 'bad'); const r = new FileReader(); r.onload = () => { try { const p = VC.importCode(String(r.result)); VC.toast(`Đã thêm hồ sơ ${esc(p.name)}`, 'ok'); VC.screens.home(); } catch (err) { VC.toast(esc(err.message), 'bad'); } }; r.readAsText(f); };
    let av = VC.AVATARS[0];
    app.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-back')) return VC.screens.home();
      if (b.dataset.use) { VC.switchProfile(b.dataset.use); return VC.screens.home(); }
      if (b.dataset.av) { av = b.dataset.av; [...$('#avs').children].forEach((x) => x.setAttribute('aria-pressed', x === b)); return; }
      if (b.hasAttribute('data-add')) { const n = $('#nn').value.trim(); if (!n) { $('#nn').focus(); return; } VC.addProfile(n.slice(0, 24), av); return VC.screens.home(); }
      if (b.dataset.edit) return editProfile(b.dataset.edit);
      if (b.hasAttribute('data-file')) { const me = VC.me(); try { await dl.save({ filename: `vuon-chu-${me.name.replace(/[^\p{L}\p{N}]+/gu, '-')}-${VC.today()}.json`, data: JSON.stringify({ app: 'Vườn Chữ', made: VC.today(), code: VC.exportCode(me.id, $('#wf').checked) }) }); VC.toast('Đã lưu tệp sao lưu.', 'ok'); } catch (err) { VC.toast('Chưa lưu được tệp. Bạn có thể dùng mã ở trên.', 'bad'); } return; }
      if (b.hasAttribute('data-export')) { const c = VC.exportCode(VC.me().id, $('#wf').checked); $('#code').value = c; $('#code').select(); VC.toast((await VC.copy(c)) ? 'Đã chép mã. Dán vào máy kia nhé.' : 'Mã đã hiện trong ô, bạn chọn và chép giúp.'); return; }
      if (b.hasAttribute('data-import')) { try { const p = VC.importCode($('#code').value); VC.toast(`Đã thêm hồ sơ ${esc(p.name)}`, 'ok'); VC.screens.home(); } catch (err) { VC.toast(esc(err.message), 'bad'); } }
    };
  };
  function editProfile(id) {
    const p = VC.store().profiles.find((x) => x.id === id); if (!p) return;
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Hồ sơ</button></div><div class="page"><h2>${p.avatar} ${esc(p.name)}</h2>
      <div class="opt"><input id="rn" maxlength="24" value="${esc(p.name)}" aria-label="Tên mới"><button class="btn main" data-rename>Đổi tên</button></div>
      <div class="avs" id="avs">${VC.AVATARS.map((a) => `<button data-av="${a}" aria-pressed="${a === p.avatar}" aria-label="Hình ${a}">${a}</button>`).join('')}</div>
      <h3>Xoá dữ liệu</h3><div class="btns" style="justify-content:flex-start"><button class="btn danger" data-reset>Học lại từ đầu</button><button class="btn danger" data-del>Xoá hồ sơ</button></div></div>`;
    app.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-back')) return VC.screens.profiles();
      if (b.dataset.av) { p.avatar = b.dataset.av; VC.save(); return editProfile(id); }
      if (b.hasAttribute('data-rename')) { const n = $('#rn').value.trim(); if (n) { p.name = n.slice(0, 24); VC.save(); } return VC.screens.profiles(); }
      if (b.hasAttribute('data-reset') && await VC.ask(`Xoá hết tiến độ và sao của ${p.name}?`, 'Xoá tiến độ')) { VC.resetProfile(id); return VC.screens.profiles(); }
      if (b.hasAttribute('data-del') && await VC.ask(`Xoá hẳn hồ sơ ${p.name}? Không lấy lại được.`, 'Xoá hồ sơ')) { if (VC.setFace) VC.setFace(id, null); VC.deleteProfile(id); return VC.screens.profiles(); }
    };
  }

  // ---------- Cài đặt ----------
  VC.screens.settings = () => {
    const s = VC.settings(); const me = VC.me(); const au = me.audio; const vi = VC.voiceInfo('vi'), en = VC.voiceInfo('en');
    const has = (x) => (x.pack ? 'giọng của bố' + (x.device ? ' (câu nào chưa có thì dùng giọng của máy)' : '') : x.device ? 'giọng của máy' : 'chưa có giọng');
    const sl = (k, n) => `<div class="slider"><label for="a-${k}">${n}</label><input id="a-${k}" data-a="${k}" type="range" min="0" max="100" value="${Math.round(au[k] * 100)}"><span>${Math.round(au[k] * 100)}</span></div>`;
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Vườn</button></div><div class="page"><h2>Cài đặt của ${esc(me.name)}</h2>
      <h3>Âm thanh</h3>${sl('master', 'Âm lượng chung')}${sl('music', 'Nhạc nền')}${sl('fx', 'Hiệu ứng')}${sl('voice', 'Giọng đọc')}${sl('amb', 'Thiên nhiên')}
      <div class="opt"><label for="mute">Tắt hết âm thanh</label><input id="mute" type="checkbox" ${au.mute ? 'checked' : ''} style="width:28px;height:28px"><button class="btn" data-test>Nghe thử</button></div>
      <h3>Giọng đọc</h3><div class="opt"><label for="voice">Loại giọng</label><select id="voice"><option value="auto">Giọng của bố</option><option value="device">Chỉ giọng của máy</option><option value="off">Tắt</option></select></div>
      <div class="opt"><label for="mmode">Loại nhạc nền</label><select id="mmode"><option value="track">Bản nhạc có sẵn</option><option value="gen">Nhạc tự tạo</option></select></div>
      <p class="note">Trên máy này: tiếng Việt dùng ${has(vi)}, tiếng Anh dùng ${has(en)}. Khi không có giọng, game hiện chữ để bé đọc.</p>
      <div class="opt"><label for="rate">Tốc độ đọc</label><input id="rate" type="range" min="0.7" max="1.2" step="0.05" value="${s.rate}"></div>
      <h3>Khung cảnh</h3><div class="opt"><label for="season">Mùa</label><select id="season">${Object.entries(VC.SEASONS).map(([k, n]) => `<option value="${k}" ${me.season === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="opt"><label for="decorOn">Lá, chim, mây bay qua màn hình</label><input id="decorOn" type="checkbox" ${me.decor !== false ? 'checked' : ''} style="width:28px;height:28px"></div>
      <h3>Bài học</h3><div class="opt"><label for="per">Số câu mỗi bài</label><select id="per">${[5, 6, 8, 10, 12].map((n) => `<option ${n === s.perLesson ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="opt"><label for="goal">Mục tiêu mỗi ngày</label><select id="goal">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === s.goal ? 'selected' : ''}>${n} bài</option>`).join('')}</select></div>
      <p class="note">Âm thanh, mùa và độ khó được lưu riêng cho từng bé. Mọi tiến độ chỉ lưu trong trình duyệt của máy này, nên thỉnh thoảng hãy lấy mã hoặc tệp sao lưu ở trang Hồ sơ.</p></div>`;
    $('#voice').value = s.voice === 'claude' ? 'auto' : s.voice; $('#mmode').value = me.musicMode === 'gen' ? 'gen' : 'track';
    const upd = () => {
      if (!$('#mute')) { app.oninput = app.onchange = null; return; }
      app.querySelectorAll('input[data-a]').forEach((r) => { au[r.dataset.a] = r.value / 100; if (r.nextElementSibling) r.nextElementSibling.textContent = r.value; });
      au.mute = $('#mute').checked; s.voice = $('#voice').value; const mm = $('#mmode').value === 'gen' ? 'gen' : 'track'; if (mm !== (me.musicMode === 'gen' ? 'gen' : 'track')) { me.musicMode = mm; VC.music.restart(); } s.rate = +$('#rate').value; s.perLesson = +$('#per').value; s.goal = +$('#goal').value;
      const ns = $('#season').value, nd = $('#decorOn').checked; const sc = ns !== me.season || nd !== (me.decor !== false); me.season = ns; me.decor = nd;
      VC.save(); VC.applyAudio(); if (sc) { VC.applySeason(); VC.decor(document.getElementById('decor'), ED === 'phone' ? 4 : 7); }
    };
    app.oninput = upd; app.onchange = upd;
    app.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-back')) { app.oninput = app.onchange = null; return VC.screens.home(); } if (b.hasAttribute('data-test')) { upd(); VC.fx('win'); VC.speak(me.lang === 'en' ? 'Hello! Let us learn new words.' : 'Chào bé! Mình cùng học từ mới nhé.', me.lang); } };
  };
  VC.onVoices = () => { if ($('#voice')) VC.screens.settings(); };

  // ---------- Khởi động ----------
  const start = () => VC.screens.home();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}
