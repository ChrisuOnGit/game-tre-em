// Vườn Chữ – mùa, vật trang trí bay qua, Cô Ong cổ vũ chuỗi/combo, đường chạy của Mầm trong bài học.
{
  const VC = window.VC; const esc = VC.esc;
  const ED = window.VC_EDITION || 'phone';
  VC.SEASONS = { auto: 'Tự đổi theo tháng', xuan: 'Mùa xuân', ha: 'Mùa hạ', thu: 'Mùa thu', dong: 'Mùa đông' };
  VC.season = () => { const s = VC.me().season || 'auto'; if (s !== 'auto') return s; const m = new Date().getMonth() + 1; return m >= 2 && m <= 4 ? 'xuan' : m >= 5 && m <= 7 ? 'ha' : m >= 8 && m <= 10 ? 'thu' : 'dong'; };
  VC.applySeason = () => { const s = VC.season(); document.documentElement.dataset.season = s; if (VC.ambience && VC.me().audio) VC.ambience.start(s); };

  // ---------- Hình nhỏ ----------
  const SVG = {
    petal: '<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="5" ry="8" fill="#ffb7d0" transform="rotate(30 10 10)"/></svg>',
    leaf: (c) => `<svg viewBox="0 0 24 24"><path d="M4 20C4 9 11 4 21 3c-1 10-6 17-17 17z" fill="${c}"/><path d="M4 20 15 9" stroke="#8a4b1f" stroke-width="1.2"/></svg>`,
    snow: '<svg viewBox="0 0 20 20"><g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M10 2v16M3 6l14 8M3 14l14-8"/></g></svg>',
    cloud: '<svg viewBox="0 0 80 40"><path d="M18 34h46a12 12 0 0 0 0-24 16 16 0 0 0-30-4 12 12 0 0 0-16 12A8 8 0 0 0 18 34z" fill="#fff" opacity=".9"/></svg>',
    bird: '<svg viewBox="0 0 30 16"><path d="M2 10q6-8 13 0q7-8 13 0" stroke="#33475b" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    butterfly: '<svg viewBox="0 0 30 24"><ellipse cx="9" cy="9" rx="7" ry="6" fill="#ffd166"/><ellipse cx="21" cy="9" rx="7" ry="6" fill="#ffd166"/><ellipse cx="10" cy="18" rx="5" ry="4" fill="#ff9f68"/><ellipse cx="20" cy="18" rx="5" ry="4" fill="#ff9f68"/><rect x="14" y="5" width="2" height="16" rx="1" fill="#5a3b12"/></svg>',
    wind: '<svg viewBox="0 0 80 20"><path d="M2 8h50q8 0 8-6M10 16h44" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/></svg>',
    snail: '<svg viewBox="0 0 48 30"><path d="M4 26h38q4 0 4-3H8z" fill="#c9a26b"/><circle cx="24" cy="15" r="10" fill="#b76e3c"/><path d="M24 15m-6 0a6 6 0 1 1 6 6" stroke="#ffd9a8" stroke-width="2" fill="none"/><path d="M40 24q2-8 0-12M43 23q3-7 3-11" stroke="#c9a26b" stroke-width="2" fill="none"/><circle cx="40" cy="12" r="1.6" fill="#333"/><circle cx="46" cy="12" r="1.6" fill="#333"/></svg>',
    sun: '<svg viewBox="0 0 100 100"><g class="rays" stroke="#ffd54a" stroke-width="5" stroke-linecap="round">' + Array.from({ length: 12 }, (_, i) => `<path d="M50 6v12" transform="rotate(${i * 30} 50 50)"/>`).join('') + '</g><circle cx="50" cy="50" r="24" fill="#ffd54a"/><circle cx="42" cy="47" r="2.6" fill="#7a4b00"/><circle cx="58" cy="47" r="2.6" fill="#7a4b00"/><path d="M42 57q8 7 16 0" stroke="#7a4b00" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>'
  };
  VC.bee = (size = 70) => `<svg class="bee" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="22" cy="20" rx="11" ry="8" fill="#e6f6ff" stroke="#9cc9e6" stroke-width="1.5" transform="rotate(-25 22 20)"/><ellipse cx="42" cy="20" rx="11" ry="8" fill="#e6f6ff" stroke="#9cc9e6" stroke-width="1.5" transform="rotate(25 42 20)"/><ellipse cx="32" cy="38" rx="18" ry="17" fill="#ffcf33"/><path d="M15 34h34M14 42h36" stroke="#3b2a12" stroke-width="5"/><circle cx="26" cy="32" r="2.6" fill="#3b2a12"/><circle cx="38" cy="32" r="2.6" fill="#3b2a12"/><path d="M27 39q5 4 10 0" stroke="#3b2a12" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="22" cy="37" r="2.4" fill="#ff8f7a" opacity=".7"/><circle cx="42" cy="37" r="2.4" fill="#ff8f7a" opacity=".7"/><path d="M28 21q-3-8-7-9M36 21q3-8 7-9" stroke="#3b2a12" stroke-width="1.8" fill="none"/><path d="M18 50q14 8 28 0" stroke="#ff6f59" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

  // ---------- Vật trang trí bay qua ----------
  const SETS = {
    xuan: [['petal', 'fall'], ['petal', 'fall'], ['butterfly', 'flutter'], ['bird', 'fly'], ['cloud', 'drift'], ['snail', 'crawl']],
    ha: [['cloud', 'drift'], ['bird', 'fly'], ['butterfly', 'flutter'], ['cloud', 'drift'], ['snail', 'crawl']],
    thu: [['leafO', 'fall'], ['leafR', 'fall'], ['leafY', 'fall'], ['wind', 'blow'], ['bird', 'fly'], ['snail', 'crawl']],
    dong: [['snow', 'fall'], ['snow', 'fall'], ['snow', 'fall'], ['cloud', 'drift'], ['wind', 'blow']]
  };
  let decorTimer = 0, layer = null;
  const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function spawn(root, max, onlyGentle) {
    if (!root.isConnected || document.hidden) return;
    if (root.querySelectorAll('.dec').length >= max) return;
    const s = VC.season(); let [kind, mv] = SETS[s][Math.floor(Math.random() * SETS[s].length)];
    if (onlyGentle && mv !== 'drift' && mv !== 'fly') return;
    if (mv === 'crawl' && root.querySelector('.dec.crawl')) return;
    const el = document.createElement('div'); el.className = 'dec ' + mv;
    el.innerHTML = kind.startsWith('leaf') ? SVG.leaf({ leafO: '#f08a24', leafR: '#d9542b', leafY: '#f2c230' }[kind]) : SVG[kind];
    const dur = { fall: 9 + Math.random() * 6, drift: 30 + Math.random() * 20, fly: 10 + Math.random() * 6, flutter: 14 + Math.random() * 6, blow: 5 + Math.random() * 3, crawl: 60 }[mv];
    el.style.setProperty('--d', dur + 's');
    el.style.setProperty('--x', Math.round(Math.random() * 90) + '%');
    el.style.setProperty('--y', Math.round(5 + Math.random() * (mv === 'drift' || mv === 'fly' ? 25 : 60)) + '%');
    el.style.setProperty('--s', (0.7 + Math.random() * 0.6).toFixed(2));
    el.addEventListener('animationend', () => el.remove());
    root.appendChild(el);
  }
  VC.decor = (root, max, gentle) => {
    clearInterval(decorTimer); if (layer && layer !== root) layer.innerHTML = '';
    layer = root; if (!root) return;
    root.innerHTML = '';
    if (VC.season() === 'ha') root.insertAdjacentHTML('beforeend', `<div class="sun">${SVG.sun}</div><div class="rays-light"></div>`);
    if (VC.me().decor === false || reduced()) return;
    spawn(root, max, gentle); decorTimer = setInterval(() => spawn(root, max, gentle), gentle ? 7000 : ED === 'phone' ? 4200 : 2800);
  };
  VC.decorStop = () => { clearInterval(decorTimer); };

  // ---------- Chuỗi / combo và Cô Ong ----------
  const CHEER = { vi: ['Cố lên!', 'Giỏi quá!', 'Tuyệt vời!', 'Siêu quá!', 'Tiếp tục nào!', 'Vo ve! Bé giỏi quá đi thôi!'], en: ['Keep going!', 'Super!', 'Awesome!', 'Great job!', 'Wow!', 'Buzz buzz! Well done, buddy!'] };
  let cheerT = 0;
  VC.cheer = (n, lang) => {
    const en = lang === 'en'; let el = document.querySelector('.cheer');
    if (!el) { el = document.createElement('div'); el.className = 'cheer'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    const label = en ? `Combo x${n}!` : `Chuỗi ${n}!`; const list = CHEER[en ? 'en' : 'vi'], msg = list[Math.floor(Math.random() * list.length)];
    el.innerHTML = `<div class="bubble"><b>${esc(label)}</b> ${esc(msg)}</div>${VC.bee(ED === 'phone' ? 64 : 84)}`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(cheerT); cheerT = setTimeout(() => el.classList.remove('on'), 2200);
    VC.fx('streak');
    return msg;
  };
  VC.isCheerStep = (n) => n === 3 || n === 5 || n === 7 || (n >= 10 && n % 5 === 0);

  // ---------- Đường chạy của Mầm ----------
  // Mầm đi, chạy hay nhảy tuỳ tốc độ trả lời trung bình; Cô Ong đợi ở cuối đường.
  VC.trackHTML = () => `<div class="track" aria-hidden="true"><div class="tdecor"></div><div class="ground"></div><div class="goal">${VC.bee(ED === 'phone' ? 40 : 52)}<span class="flag">🌼</span></div><div class="runner walk" style="left:0%">${VC.mascot(ED === 'phone' ? 40 : 52)}</div></div><div class="pace note" aria-live="polite"></div>`;
  VC.paceOf = (times) => {
    if (!times.length) return 'walk'; const last = times.slice(-3); const avg = last.reduce((a, b) => a + b, 0) / last.length;
    return avg < 3500 ? 'jump' : avg < 7000 ? 'run' : 'walk';
  };
  VC.PACE_TXT = { walk: { vi: 'Mầm đang đi bộ', en: 'Mầm is walking' }, run: { vi: 'Mầm đang chạy', en: 'Mầm is running' }, jump: { vi: 'Mầm nhảy tưng tưng!', en: 'Mầm is jumping!' } };
  VC.moveRunner = (frac, pace, lang) => {
    const r = document.querySelector('.track .runner'); if (!r) return;
    r.style.left = `calc(${Math.min(1, frac) * 100}% - ${frac * (ED === 'phone' ? 40 : 52)}px)`;
    r.className = 'runner ' + pace;
    const p = document.querySelector('.pace'); if (p) p.textContent = VC.PACE_TXT[pace][lang === 'en' ? 'en' : 'vi'];
  };
}
