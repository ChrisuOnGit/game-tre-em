// Vườn Chữ – phần thêm của bản máy tính: gõ từ, mưa chữ, khu trò chơi, bảng phụ huynh.
{
  const VC = window.VC; const esc = VC.esc; const $ = (s, r = document) => r.querySelector(s);
  const app = document.getElementById('app');

  // ---------- Gõ từ ----------
  VC.R.type = (q, ctx) => {
    const vi = q.lang === 'vi'; let tries = 0;
    ctx.root.innerHTML = `<div class="ask">${vi ? 'Gõ từ này' : 'Type the word'}</div><div class="big">${q.item.e}</div>${VC.canSpeak(q.lang) ? '<button class="say" data-say aria-label="Nghe lại">🔊</button>' : ''}
      <div class="typebox"><input id="ty" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ô gõ chữ"><button class="btn main" data-ok>Xong</button></div>
      <div class="note" id="tyv"></div>${vi ? '<p class="note">Gõ kiểu Telex: s sắc, f huyền, r hỏi, x ngã, j nặng, aa â, aw ă, ee ê, oo ô, ow ơ, uw ư, dd đ. Máy có Unikey thì gõ bình thường.</p>' : ''}`;
    const inp = $('#ty', ctx.root), view = $('#tyv', ctx.root);
    const val = () => (vi ? VC.telex(inp.value) : inp.value);
    const s = $('[data-say]', ctx.root); if (s) { s.onclick = () => VC.speak(q.item.w, q.lang); setTimeout(() => VC.speak(q.item.w, q.lang), 250); }
    inp.oninput = () => { view.textContent = vi ? 'Chữ của bé: ' + val() : ''; };
    const check = () => {
      if (!inp.value.trim()) return;
      if (VC.sameWord(val(), q.item.w) || VC.sameWord(inp.value, q.item.w)) { inp.disabled = true; ctx.answer(true); return; }
      tries++; ctx.answer(false); inp.select();
      if (tries >= 2) view.textContent = (vi ? 'Từ đúng là: ' : 'The word is: ') + q.item.w;
    };
    $('[data-ok]', ctx.root).onclick = check;
    inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    setTimeout(() => inp.focus(), 50);
  };

  // ---------- Mưa chữ ----------
  // Chữ rơi xuống theo 4 làn; nhìn hình (và nghe) rồi bấm đúng chữ trước khi chạm đất.
  function rain(items, lang, rounds, onEnd) {
    let round = 0, score = 0, miss = 0, raf = 0, falling = [], target = null, last = 0, alive = true;
    const box = document.createElement('div'); box.className = 'rain';
    box.innerHTML = `<div class="rhead"><div class="big" id="rt"></div><div><b id="rs">0</b> điểm · lượt <b id="rr">1</b>/${rounds}</div></div><div class="sky" id="sky"></div>`;
    const sky = $('#sky', box);
    const newRound = () => {
      round++; if (round > rounds) return end();
      $('#rr', box).textContent = round; falling.forEach((f) => f.el.remove()); falling = [];
      target = items[Math.floor(Math.random() * items.length)];
      $('#rt', box).textContent = target.e; VC.speak(target.w, lang);
      const opts = VC.shuffle([target, ...VC.pick(items.filter((x) => x !== target), 3)]);
      opts.forEach((it, lane) => {
        const el = document.createElement('button'); el.className = 'drop'; el.textContent = it.w;
        el.style.left = `calc(${lane * 25}% + 4px)`; sky.appendChild(el);
        const f = { el, it, y: -40 - Math.random() * 120, v: 40 + Math.random() * 25 + round * 3 };
        el.onclick = () => hit(f); falling.push(f);
      });
    };
    const hit = (f) => {
      if (!alive) return;
      if (f.it === target) { score += 10; VC.fx('ok'); f.el.classList.add('hit'); $('#rs', box).textContent = score; setTimeout(newRound, 350); }
      else { VC.fx('bad'); f.el.classList.add('miss'); f.el.disabled = true; miss++; }
    };
    const tick = (t) => {
      if (!alive) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const H = sky.clientHeight;
      for (const f of falling) { f.y += f.v * dt; f.el.style.transform = `translateY(${f.y}px)`; }
      if (target && falling.some((f) => f.it === target && f.y > H - 30)) { VC.fx('bad'); miss++; VC.toast(`${esc(target.w)}`, 'bad'); newRound(); }
      raf = requestAnimationFrame(tick);
    };
    const end = () => { alive = false; cancelAnimationFrame(raf); onEnd(score, miss); };
    setTimeout(() => { newRound(); raf = requestAnimationFrame(tick); }, 300);
    box.stop = () => { alive = false; cancelAnimationFrame(raf); };
    return box;
  }
  VC.R.rain = (q, ctx) => {
    ctx.root.innerHTML = `<div class="ask">${q.lang === 'en' ? 'Word rain: click the word for the picture' : 'Mưa chữ: bấm vào chữ đúng với hình'}</div>`;
    ctx.root.appendChild(rain(q.items, q.lang, 5, (score) => { VC.toast(`Mưa chữ: ${score} điểm`, 'ok'); setTimeout(ctx.next, 900); }));
  };

  // ---------- Khu trò chơi ----------
  VC.screens.arcade = () => {
    const me = VC.me(); const lang = me.lang; const g = me.grade[lang];
    VC.music.play('game');
    const pics = VC.topicList(lang, g).filter((t) => t.type === 'pic');
    const all = pics.length ? pics : VC.topicList(lang, 1).concat(VC.topicList(lang, 2), VC.topicList(lang, 3)).filter((t) => t.type === 'pic');
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Vườn</button></div><div class="page"><h2>Trò chơi thêm</h2>
      <p class="note">Chơi với từ của ${lang === 'vi' ? 'Tiếng Việt' : 'English'} lớp ${g}${pics.length ? '' : ' (lớp này không có chủ đề hình, nên dùng từ lớp 1 đến 3)'}.</p>
      <h3>Mưa chữ</h3><div class="btns" style="justify-content:flex-start">${all.map((t) => `<button class="btn" data-rain="${t.id}">${t.icon} ${esc(t.name)}</button>`).join('')}</div>
      <h3>Luyện gõ từ</h3><div class="btns" style="justify-content:flex-start">${all.map((t) => `<button class="btn" data-type="${t.id}">${t.icon} ${esc(t.name)}</button>`).join('')}</div>
      <div id="play"></div></div>`;
    let cur = null;
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-back')) { if (cur && cur.stop) cur.stop(); return VC.screens.home(); }
      if (b.dataset.rain) {
        if (cur && cur.stop) cur.stop(); const t = VC.topicById(b.dataset.rain); const play = $('#play'); play.innerHTML = '';
        cur = rain(t.items, t.lang, 8, (score, miss) => { play.innerHTML = `<div class="done"><div class="st">🌧️ ${score}</div><p>${score / 10} chữ đúng, ${miss} lần trượt</p></div>`; const m = VC.me(); m.stars += Math.max(1, Math.round(score / 30)); VC.save(); });
        play.appendChild(cur); play.scrollIntoView({ behavior: 'smooth' });
      }
      if (b.dataset.type) {
        const t = VC.topicById(b.dataset.type); const its = VC.pick(t.items, 6);
        VC.startLessonCustom(t, its.map((it) => ({ kind: 'type', item: it, topic: t, lang: t.lang })));
      }
    };
  };
  VC.startLessonCustom = (t, qs) => VC.startLesson(t, qs);

  // ---------- Bảng phụ huynh ----------
  const dstr = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  VC.screens.parent = (pid) => {
    const s = VC.store(); const p = s.profiles.find((x) => x.id === pid) || VC.me();
    const cards = Object.entries(p.srs); const learned = cards.length; const known = cards.filter(([, c]) => c.b >= 3).length;
    const tot = cards.reduce((a, [, c]) => [a[0] + c.ok, a[1] + c.ok + c.bad], [0, 0]);
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dstr(d); days.push({ k, wd: WD[d.getDay()], v: p.days[k] || { q: 0, ok: 0, l: 0 } }); }
    const maxQ = Math.max(10, ...days.map((d) => d.v.q));
    let streak = 0; for (let i = 0; ; i++) { const d = new Date(); d.setDate(d.getDate() - i); const v = p.days[dstr(d)]; if (v && v.l) streak++; else if (i > 0) break; else continue; if (i > 400) break; }
    const box = [0, 0, 0, 0, 0, 0]; cards.forEach(([, c]) => box[c.b]++);
    const weak = cards.filter(([, c]) => c.bad > 0).sort((a, b) => (b[1].bad - b[1].ok) - (a[1].bad - a[1].ok)).slice(0, 12);
    const label = (k) => { const [lang, ...r] = k.split(':'); let t = r.join(':'); if (t.startsWith('s:')) t = t.slice(2); else if (t.startsWith('c:')) t = t.slice(2); else if (/^(ant|syn):/.test(t)) t = t.slice(4).replace('~', ' ↔ '); return (lang === 'en' ? 'EN · ' : 'VI · ') + t; };
    const topicRows = (lang) => [1, 2, 3, 4, 5].map((g) => VC.topicList(lang, g).map((t) => {
      const seen = VC.topicSeen(t); if (!seen) return ''; const st = VC.topicStage(t);
      return `<tr><td class="name">Lớp ${g} · ${esc(t.name)}</td><td>${seen}/${t.items.length}</td><td><div class="hbar"><i style="width:${(st / 5) * 100}%"></i></div></td></tr>`;
    }).join('')).join('');
    const rows = topicRows('vi') + topicRows('en');
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Vườn</button></div><div class="page wide"><h2>Bảng theo dõi của phụ huynh</h2>
      <div class="seg" style="margin:0 0 14px" role="group" aria-label="Chọn bé">${s.profiles.map((x) => `<button data-p="${x.id}" aria-pressed="${x.id === p.id}">${x.avatar} ${esc(x.name)}</button>`).join('')}</div>
      <div class="kpis"><div><b>${learned}</b><span>mục đã gặp</span></div><div><b>${known}</b><span>mục đã thuộc</span></div><div><b>${tot[1] ? Math.round((tot[0] / tot[1]) * 100) : 0}%</b><span>trả lời đúng</span></div><div><b>${streak}</b><span>ngày học liền</span></div></div>
      <div class="cols"><section><h3>7 ngày qua</h3><div class="week">${days.map((d) => `<div><i style="height:${(d.v.q / maxQ) * 100}%" title="${d.v.q} câu"></i><span>${d.wd}</span><small>${d.v.q}</small></div>`).join('')}</div><p class="note">Số câu đã trả lời mỗi ngày.</p>
        <h3>Mức nhớ</h3><div class="boxes">${box.map((n, i) => `<div><b>${n}</b><span>${['Mới sai', 'Hộp 1', 'Hộp 2', 'Hộp 3', 'Hộp 4', 'Thuộc lâu'][i]}</span></div>`).join('')}</div><p class="note">Mỗi lần đúng, mục lên một hộp và được ôn thưa hơn (1, 2, 4, 7, 14 ngày). Sai thì về hộp đầu.</p></section>
      <section><h3>Bé hay nhầm</h3>${weak.length ? `<ul class="weak">${weak.map(([k, c]) => `<li><span>${esc(label(k))}</span><small>sai ${c.bad} · đúng ${c.ok}</small></li>`).join('')}</ul>` : '<p class="note">Chưa có mục nào bé trả lời sai.</p>'}</section></div>
      <h3>Theo chủ đề</h3>${rows ? `<table class="ttab"><thead><tr><th>Chủ đề</th><th>Đã gặp</th><th>Mức cây</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="note">Bé chưa học chủ đề nào.</p>'}</div>`;
    app.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-back')) return VC.screens.home(); if (b.dataset.p) VC.screens.parent(b.dataset.p); };
  };
}
