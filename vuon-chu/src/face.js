// Vườn Chữ – ảnh mặt của bé trên nhân vật Mầm. Ảnh chỉ nằm trong trình duyệt của máy này.
{
  const VC = window.VC; const esc = VC.esc; const $ = (s, r = document) => r.querySelector(s);
  const app = document.getElementById('app');
  VC.screens = VC.screens || {};
  const KEY = (id) => 'vuonchu.face.' + id;
  const cache = {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  VC.faceOf = (id) => {
    id = id || VC.me().id; if (id in cache) return cache[id];
    let f = null; try { const s = JSON.parse(localStorage.getItem(KEY(id)) || 'null'); if (s && /^data:image\/(png|jpeg);base64,/.test(s.img)) f = { img: s.img, dx: +s.dx || 0, dy: +s.dy || 0, scale: +s.scale || 1 }; } catch (e) { /* không đọc được */ }
    return (cache[id] = f);
  };
  VC.setFace = (id, f) => {
    cache[id] = f;
    try { if (f) localStorage.setItem(KEY(id), JSON.stringify(f)); else localStorage.removeItem(KEY(id)); return true; } catch (e) { return false; }
  };

  // Nhân vật Mầm (hạt mầm), có thể mang mặt của bé
  let uid = 0;
  VC.mascot = (size = 64, opt = {}) => {
    const face = 'face' in opt ? opt.face : VC.faceOf(); const id = 'mf' + (uid++);
    let inner;
    if (face) {
      const w = 34 * face.scale; const x = 32 + face.dx - w / 2, y = 39 + face.dy - w / 2;
      inner = `<defs><clipPath id="${id}"><ellipse cx="32" cy="39" rx="16" ry="17.5"/></clipPath></defs><ellipse cx="32" cy="39" rx="16" ry="17.5" fill="#e3a86b"/><image href="${face.img}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${id})"/><ellipse cx="32" cy="39" rx="16" ry="17.5" fill="none" stroke="#9c6534" stroke-width="1.5"/>`;
    } else {
      inner = `<ellipse cx="32" cy="40" rx="14" ry="15" fill="#e3a86b"/><circle cx="25" cy="36" r="3.4" fill="#2b1a0b"/><circle cx="39" cy="36" r="3.4" fill="#2b1a0b"/><circle cx="26" cy="35" r="1.1" fill="#fff"/><circle cx="40" cy="35" r="1.1" fill="#fff"/><path d="M27 45q5 5 10 0" stroke="#2b1a0b" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="20" cy="43" r="3" fill="#ff8f7a" opacity=".6"/><circle cx="44" cy="43" r="3" fill="#ff8f7a" opacity=".6"/>`;
    }
    return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="38" rx="20" ry="22" fill="#c9884f"/>${inner}<path d="M32 17q-2-10 8-13q2 9-8 13z" fill="#5ec24a"/><path d="M32 17q-8-8-16-4q6 8 16 4z" fill="#7fd36a"/><ellipse cx="24" cy="60" rx="5" ry="2.6" fill="#9c6534"/><ellipse cx="40" cy="60" rx="5" ry="2.6" fill="#9c6534"/></svg>`;
  };

  // ---------- Màn hình chỉnh ảnh ----------
  const FE = { work: null, strokes: [], cur: null, z: 1, ox: 0, oy: 0, pan: null, panMode: false, adj: false, move: null, pts: new Map(), pinch: null, cache: null, draft: null, drag: null };
  function rdp(pts, eps) {
    if (pts.length < 3 || eps <= 0) return pts.slice();
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
    while (st.length) { const [a, b] = st.pop(); const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1; let md = -1, mi = -1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len; if (d > md) { md = d; mi = i; } }
      if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
    return pts.filter((_, i) => keep[i]);
  }
  function chaikin(pts, it) { for (let n = 0; n < it; n++) { const o = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); } pts = o; } return pts; }
  VC._lasso = { rdp, chaikin, FE }; // dùng cho bài kiểm tra tự động
  const raw = () => [].concat(...FE.strokes);
  function lassoPts() {
    const r = raw(), lv = +($('#fSmooth') ? $('#fSmooth').value : 4); if (r.length < 3 || !lv || !FE.work) return r;
    const key = r.length + ':' + lv + ':' + (r[0] || []).join(',') + (r[r.length - 1] || []).join(','); if (FE.cache && FE.cache.key === key) return FE.cache.pts;
    let p = rdp(r, (lv * Math.max(FE.work.width, FE.work.height)) / 900); if (p.length < 3) p = r; p = chaikin(p, lv >= 7 ? 4 : lv >= 3 ? 3 : 2);
    FE.cache = { key, pts: p }; return p;
  }
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  function inPoly(p, [x, y]) { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; }
  const moveShape = (dx, dy) => { FE.strokes.forEach((s) => s.forEach((q) => { q[0] += dx; q[1] += dy; })); FE.cache = null; };
  function scaleShape(f) { const p = raw(); if (p.length < 3) return VC.toast('Hãy khoanh hoặc chọn hình bầu dục trước nhé'); let cx = 0, cy = 0; p.forEach((q) => { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length; FE.strokes.forEach((s) => s.forEach((q) => { q[0] = cx + (q[0] - cx) * f; q[1] = cy + (q[1] - cy) * f; })); FE.cache = null; draw(); }
  function clampView() { const w = FE.work; if (!w) return; FE.z = clamp(FE.z, 1, 8); const vw = w.width / FE.z, vh = w.height / FE.z; FE.ox = clamp(FE.ox, -vw * 0.5, w.width - vw * 0.5); FE.oy = clamp(FE.oy, -vh * 0.5, w.height - vh * 0.5); const zl = $('#fZl'); if (zl) zl.textContent = Math.round(FE.z * 100) + '%'; }
  function zoomAt(cx, cy, f) { if (!FE.work) return; const ix = cx / FE.z + FE.ox, iy = cy / FE.z + FE.oy; FE.z = clamp(FE.z * f, 1, 8); FE.ox = ix - cx / FE.z; FE.oy = iy - cy / FE.z; clampView(); draw(); }
  function draw() {
    const cv = $('#fEdit'); if (!cv) return; const c = cv.getContext('2d'); const w = FE.work; c.setTransform(1, 0, 0, 1, 0, 0);
    if (!w) { cv.width = 480; cv.height = 320; c.fillStyle = '#eef6ea'; c.fillRect(0, 0, 480, 320); c.fillStyle = '#4d6650'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText('Bấm "Chọn ảnh" để bắt đầu', 240, 165); return; }
    c.fillStyle = '#dfe9dc'; c.fillRect(0, 0, w.width, w.height); c.setTransform(FE.z, 0, 0, FE.z, -FE.ox * FE.z, -FE.oy * FE.z); c.drawImage(w, 0, 0);
    const p = FE.cur ? raw() : lassoPts();
    if (p.length > 2) { c.fillStyle = 'rgba(20,30,20,.55)'; c.beginPath(); c.rect(0, 0, w.width, w.height); poly(c, p); c.fill('evenodd'); }
    if (p.length > 1) { const lw = Math.max(2, w.width / 200) / FE.z; c.lineWidth = lw; c.strokeStyle = FE.adj ? '#5ab2ff' : '#ffc83d'; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0); cv.style.cursor = FE.adj ? 'move' : FE.panMode ? 'grab' : 'crosshair';
  }
  function setWork(im) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || !ih) return VC.toast('Không mở được ảnh này');
    const k = Math.min(1, 800 / Math.max(iw, ih)); const c = document.createElement('canvas'); c.width = Math.round(iw * k); c.height = Math.round(ih * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    FE.work = c; FE.strokes = []; FE.cur = null; FE.z = 1; FE.ox = FE.oy = 0; FE.cache = null; const cv = $('#fEdit'); cv.width = c.width; cv.height = c.height; draw();
  }
  function cutOut() {
    const w = FE.work, p = lassoPts(); if (!w) return VC.toast('Hãy chọn ảnh trước nhé'); if (p.length < 3) return VC.toast('Hãy vẽ một vòng quanh mặt bé trước nhé');
    const fth = (+$('#fFeather').value * Math.max(w.width, w.height)) / 500; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w.width, Math.ceil(x1)); y1 = Math.min(w.height, Math.ceil(y1)); if (x1 - x0 < 10 || y1 - y0 < 10) return VC.toast('Vòng khoanh hơi nhỏ, vẽ to hơn chút nhé');
    const m = Math.ceil(fth * 2) + 2, sz = Math.max(x1 - x0, y1 - y0) + 2 * m; const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d');
    x.translate(m - x0 + (sz - 2 * m - (x1 - x0)) / 2, m - y0 + (sz - 2 * m - (y1 - y0)) / 2); if (fth > 0 && 'filter' in x) x.filter = `blur(${fth.toFixed(1)}px)`;
    x.fillStyle = '#fff'; x.beginPath(); poly(x, p); x.fill(); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.drawImage(w, 0, 0);
    const o = document.createElement('canvas'); o.width = o.height = Math.min(256, sz); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
    let img = ''; try { img = o.toDataURL('image/png'); } catch (e) { return VC.toast('Trình duyệt không cho cắt ảnh này'); }
    FE.draft = { img, dx: 0, dy: 0, scale: 1 }; $('#fScale').value = 100; prev(); VC.toast('Cắt xong! Kéo để đặt mặt bé vào Mầm nhé.', 'ok');
  }
  function prev() { const b = $('#fPrev'); if (b) b.innerHTML = VC.mascot(220, { face: FE.draft }); }
  const evPt = (e, el) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) * el.width) / (r.width || 1), ((e.clientY - r.top) * el.height) / (r.height || 1)]; };
  const toImg = (p) => [p[0] / FE.z + FE.ox, p[1] / FE.z + FE.oy];

  VC.screens.face = () => {
    const me = VC.me(); const cur = VC.faceOf(me.id); FE.draft = cur ? Object.assign({}, cur) : null;
    app.onclick = null;
    app.innerHTML = `<div class="bar"><button class="icon" data-back>← Vườn</button></div><div class="page face"><h2>Ảnh mặt của ${esc(me.name)}</h2>
      <p class="note">Chọn một ảnh có mặt bé, khoanh quanh mặt rồi bấm Cắt. Ảnh chỉ được lưu trong trình duyệt của máy này và không gửi đi đâu.</p>
      <div class="btns" style="justify-content:flex-start"><label class="btn main" for="fFile">Chọn ảnh</label><input id="fFile" type="file" accept="image/*" hidden>
        <button class="btn" data-f="oval">Hình bầu dục</button><button class="btn" data-f="undo">Bỏ nét vừa vẽ</button><button class="btn" data-f="clear">Vẽ lại</button></div>
      <div class="fwrap"><canvas id="fEdit" width="480" height="320" aria-label="Khung khoanh ảnh"></canvas></div>
      <div class="btns" style="justify-content:flex-start"><button class="icon" data-f="zin" aria-label="Phóng to">＋</button><button class="icon" data-f="zout" aria-label="Thu nhỏ">－</button><button class="icon" data-f="fit">Vừa khung</button><span id="fZl" class="note"></span>
        <button class="btn" data-f="pan" aria-pressed="false">Kéo ảnh: tắt</button><button class="btn" data-f="adj" aria-pressed="false">Chỉnh vùng cắt: tắt</button><button class="icon" data-f="big" aria-label="Vùng cắt to hơn">⬛＋</button><button class="icon" data-f="small" aria-label="Vùng cắt nhỏ hơn">⬛－</button></div>
      <p class="note">Lăn chuột hoặc chụm hai ngón để phóng to. Giữ chuột phải, hoặc bật "Kéo ảnh", để dời ảnh. Bật "Chỉnh vùng cắt" rồi kéo bên trong vùng để dời vùng, kéo bên ngoài để dời ảnh.</p>
      <div class="opt"><label for="fSmooth">Làm mượt đường cắt</label><input id="fSmooth" type="range" min="0" max="10" value="4"></div>
      <div class="opt"><label for="fFeather">Làm mềm viền</label><input id="fFeather" type="range" min="0" max="10" value="3"></div>
      <div class="btns" style="justify-content:flex-start"><button class="btn main" data-f="cut">Cắt</button></div>
      <h3>Đặt mặt vào Mầm</h3><div class="fprev" id="fPrev" aria-label="Kéo để đặt mặt"></div>
      <div class="opt"><label for="fScale">Cỡ ảnh</label><input id="fScale" type="range" min="40" max="250" value="${Math.round((FE.draft ? FE.draft.scale : 1) * 100)}"></div>
      <div class="btns" style="justify-content:flex-start"><button class="btn main" data-f="save">Lưu ảnh</button><button class="btn danger" data-f="del">Xoá ảnh</button></div></div>`;
    draw(); prev();
    const cv = $('#fEdit'), pv = $('#fPrev');
    $('#fFile').onchange = (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; if (!/^image\//.test(f.type)) return VC.toast('Hãy chọn tệp ảnh (JPG hoặc PNG)');
      const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => setWork(im); im.onerror = () => VC.toast('Không mở được ảnh này, thử ảnh khác nhé'); im.src = r.result; }; r.readAsDataURL(f);
    };
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerdown', (e) => {
      if (!FE.work) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ }
      const p = evPt(e, cv); FE.pts.set(e.pointerId, p);
      if (FE.pts.size === 2) { if (FE.cur) { FE.strokes.pop(); FE.cur = null; } const [a, b] = [...FE.pts.values()]; FE.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
      if (e.button === 1 || e.button === 2 || FE.panMode) { FE.pan = p; return; }
      if (FE.adj) { if (raw().length < 3) return VC.toast('Hãy khoanh hoặc chọn hình bầu dục trước nhé'); FE.move = { type: inPoly(raw(), toImg(p)) ? 'shape' : 'photo', p }; return; }
      FE.cur = [toImg(p)]; FE.strokes.push(FE.cur); draw();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!FE.pts.has(e.pointerId)) return; const p = evPt(e, cv); FE.pts.set(e.pointerId, p);
      if (FE.pinch && FE.pts.size === 2) { const [a, b] = [...FE.pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        FE.ox -= (m[0] - FE.pinch.m[0]) / FE.z; FE.oy -= (m[1] - FE.pinch.m[1]) / FE.z; zoomAt(m[0], m[1], d / (FE.pinch.d || d)); FE.pinch = { d, m }; return; }
      if (FE.pan) { FE.ox -= (p[0] - FE.pan[0]) / FE.z; FE.oy -= (p[1] - FE.pan[1]) / FE.z; FE.pan = p; clampView(); draw(); return; }
      if (FE.move) { const dx = (p[0] - FE.move.p[0]) / FE.z, dy = (p[1] - FE.move.p[1]) / FE.z; if (FE.move.type === 'shape') moveShape(dx, dy); else { FE.ox -= dx; FE.oy -= dy; moveShape(-dx, -dy); } FE.move.p = p; draw(); return; }
      if (!FE.cur) return; const q = toImg(p), l = FE.cur[FE.cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 1.5 / FE.z) { FE.cur.push(q); draw(); }
    });
    const end = (e) => { FE.pts.delete(e.pointerId); if (FE.pts.size < 2) FE.pinch = null; if (FE.cur && FE.cur.length < 2) FE.strokes.pop(); FE.cur = null; FE.pan = null; FE.move = null; FE.cache = null; draw(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', (e) => { if (!FE.work) return; e.preventDefault(); if (FE.adj && raw().length > 2) return scaleShape(e.deltaY < 0 ? 1.06 : 1 / 1.06); const p = evPt(e, cv); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });
    // kéo ảnh mặt trong khung xem trước
    pv.addEventListener('pointerdown', (e) => { if (!FE.draft) return; e.preventDefault(); try { pv.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ } FE.drag = [e.clientX, e.clientY]; });
    pv.addEventListener('pointermove', (e) => { if (!FE.drag || !FE.draft) return; const k = 64 / (pv.clientWidth || 220); FE.draft.dx = clamp(FE.draft.dx + (e.clientX - FE.drag[0]) * k, -20, 20); FE.draft.dy = clamp(FE.draft.dy + (e.clientY - FE.drag[1]) * k, -20, 20); FE.drag = [e.clientX, e.clientY]; prev(); });
    const pend = () => { FE.drag = null; }; pv.addEventListener('pointerup', pend); pv.addEventListener('pointercancel', pend);
    pv.addEventListener('wheel', (e) => { if (!FE.draft) return; e.preventDefault(); FE.draft.scale = clamp(FE.draft.scale * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 0.4, 2.5); $('#fScale').value = Math.round(FE.draft.scale * 100); prev(); }, { passive: false });
    $('#fScale').oninput = (e) => { if (FE.draft) { FE.draft.scale = e.target.value / 100; prev(); } };
    $('#fSmooth').oninput = () => { FE.cache = null; draw(); };
    app.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-back')) return VC.screens.home();
      const f = b.dataset.f; const w = FE.work;
      if (f === 'oval') { if (!w) return VC.toast('Hãy chọn ảnh trước nhé'); const p = [], cx = w.width / 2, cy = w.height * 0.45, rx = w.width * 0.28, ry = Math.min(w.height * 0.38, rx * 1.3); for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } FE.strokes = [p]; FE.cache = null; draw(); }
      if (f === 'undo') { FE.strokes.pop(); FE.cache = null; draw(); }
      if (f === 'clear') { FE.strokes = []; FE.cache = null; draw(); }
      if (f === 'zin' && w) zoomAt(cv.width / 2, cv.height / 2, 1.5);
      if (f === 'zout' && w) zoomAt(cv.width / 2, cv.height / 2, 1 / 1.5);
      if (f === 'fit') { FE.z = 1; FE.ox = FE.oy = 0; clampView(); draw(); }
      if (f === 'pan') { FE.panMode = !FE.panMode; if (FE.panMode) FE.adj = false; }
      if (f === 'adj') { FE.adj = !FE.adj; if (FE.adj) FE.panMode = false; }
      if (f === 'pan' || f === 'adj') { const pb = $('[data-f=pan]'), ab = $('[data-f=adj]'); pb.textContent = 'Kéo ảnh: ' + (FE.panMode ? 'bật' : 'tắt'); pb.setAttribute('aria-pressed', FE.panMode); ab.textContent = 'Chỉnh vùng cắt: ' + (FE.adj ? 'bật' : 'tắt'); ab.setAttribute('aria-pressed', FE.adj); draw(); }
      if (f === 'big') scaleShape(1.1);
      if (f === 'small') scaleShape(1 / 1.1);
      if (f === 'cut') cutOut();
      if (f === 'save') { if (!FE.draft) return VC.toast('Hãy chọn ảnh và cắt trước nhé'); VC.toast(VC.setFace(me.id, Object.assign({}, FE.draft)) ? 'Đã lưu! Mầm giờ mang khuôn mặt của bé.' : 'Đã dùng ảnh cho lần này, nhưng trình duyệt không cho lưu lâu dài.', 'ok'); }
      if (f === 'del') { if (!VC.faceOf(me.id) && !FE.draft) return; if (await VC.ask('Xoá ảnh mặt của bé khỏi máy này?', 'Xoá ảnh')) { VC.setFace(me.id, null); FE.draft = null; FE.work = null; FE.strokes = []; draw(); prev(); VC.toast('Đã xoá ảnh. Mầm trở lại khuôn mặt cũ.'); } }
    };
  };
}
