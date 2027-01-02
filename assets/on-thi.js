/* Engine ôn thi dùng chung mọi môn: vẽ đề, chấm, gen đề theo khung, trang Đề các năm (data-page="dethi") và Luyện tập (data-page="luyentap").
   Dữ liệu: SITE (site.js), QUIZ (quiz-data.js), EXAMS + BOI_CANH (exams.js), BANK + KHUNG (bank.js). Định dạng: references/dinh-dang-du-lieu.md của skill.
   Dạng câu sẵn có: mcq (trắc nghiệm, máy chấm), so (điền đáp số, máy chấm), tuluan (tự luận / code, tự chấm theo gợi ý chia điểm).
   Dạng riêng của môn đăng ký vào window.PLUGINS[kind] = { input, cham, giai, gen } (vd. 'fd' trong mod-csdl.js), nạp trước file này.
   Node: require('./on-thi.js') trả phần lõi (không giao diện) để test. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const D = node ? Object.assign({}, require('./site.js'), require('./quiz-data.js'), require('./exams.js'), require('./bank.js')) : root;
  const SITE = D.SITE || {}, QUIZ = D.QUIZ || [], EXAMS = D.EXAMS || [], BOI_CANH = D.BOI_CANH || {}, KHUNG = D.KHUNG || [];
  const PL = k => (root.PLUGINS || {})[k];

  /* ---------- số ngẫu nhiên theo mã đề: cùng mã → cùng đề ---------- */
  function rng(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    let a = (h ^ h >>> 16) >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const maDe = c => String(c == null ? '' : c).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''); // mã nằm trong khóa lưu nên bỏ ký tự lạ
  const take = (rand, arr) => arr.splice(Math.floor(rand() * arr.length), 1)[0];

  /* ---------- ngân hàng câu: mục { ref: 'examId/partId', tags } lấy nguyên câu từ đề thật ---------- */
  let _bank;
  function bank() {
    if (_bank) return _bank;
    return (_bank = (D.BANK || []).map(b => {
      if (!b.ref) return b;
      const [eid, pid] = b.ref.split('/'), e = EXAMS.find(x => x.id === eid), p = e && e.parts.find(x => x.id === pid);
      if (!p) throw new Error('BANK: không thấy câu ' + b.ref);
      return Object.assign({}, p, { nguon: `${e.ten}, câu ${pid}`, ctx: e.ctx }, b, { id: b.ref });
    }));
  }

  const items = p => p.asks ? p.asks.map(a => [p, a]) : [[p, p]]; // [câu cha, ý được chấm]
  const diem = p => p.asks ? p.asks.reduce((s, a) => s + a.pts, 0) : p.pts;
  const tong = ps => ps.reduce((s, p) => s + diem(p), 0);

  /* ---------- gen đề theo khung: mỗi ô bốc câu có nhãn tag (cùng bối cảnh nếu cungBoiCanh), hoặc gọi mô-đun sinh câu (gen) ---------- */
  function genDe(khungId, code) {
    const K = KHUNG.find(k => k.id === khungId), C = maDe(code);
    if (!K) throw new Error('Không có khung đề ' + khungId);
    if (!C) throw new Error('Mã đề trống');
    const rand = rng(K.id + ':' + C), B = bank();
    const pool = (s, ctx) => B.filter(q => (q.tags || []).includes(s.tag) && (!ctx || q.ctx === ctx));
    let ctx = null;
    if (K.cungBoiCanh) {
      const ok = [...new Set(B.map(q => q.ctx).filter(Boolean))].filter(c => K.slots.every(s => s.gen || pool(s, c).length >= (s.n || 1)));
      if (!ok.length) throw new Error(`Khung ${K.id}: không bối cảnh nào đủ câu cho mọi ô`);
      ctx = ok[Math.floor(rand() * ok.length)];
    }
    const used = new Set(), parts = [];
    for (const s of K.slots) {
      if (s.gen) {
        const P = PL(s.gen);
        if (!P || !P.gen) throw new Error(`Khung ${K.id}: chưa nạp mô-đun sinh câu '${s.gen}'`);
        parts.push(Object.assign(P.gen(rand, s), { id: s.id, phan: s.phan }));
        continue;
      }
      const cands = pool(s, ctx).filter(q => !used.has(q.id)), n = s.n || 1;
      for (let i = 0; i < n; i++) {
        if (!cands.length) throw new Error(`Khung ${K.id}, ô ${s.id}: hết câu có nhãn '${s.tag}'`);
        const q = take(rand, cands);
        used.add(q.id);
        parts.push(Object.assign({}, q, { id: n > 1 ? `${s.id}.${i + 1}` : s.id, goc: q.id, pts: s.pts != null ? s.pts : q.pts, phan: i ? undefined : s.phan }));
      }
    }
    return { id: `gen-${K.id}-${C}`, code: C, khung: K.id, nhanh: K.nhanh, ten: `${K.ten} · mã ${C}`, head: K.head, luat: K.luat,
      time: K.time, ctx, ghiChu: K.ghiChu, parts, tuSinh: true };
  }

  /* ---------- máy chấm: trả { ok: true|false, ban, dung }; câu tự luận trả { ok: null } (tự chấm) ---------- */
  const ABC = i => 'ABCDEFGH'[i];
  const chuan = s => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  const so = x => { const t = String(x).trim().replace(/\s/g, '').replace(',', '.'); return t !== '' && isFinite(t) ? +t : NaN; }; // nhận cả dấu phẩy thập phân
  function chamSo(a, v) {
    if (v == null || String(v).trim() === '') return false;
    return [].concat(a.dap).some(d => { const x = so(v), y = so(d); return !isNaN(x) && !isNaN(y) ? Math.abs(x - y) <= (a.sai || 0) + 1e-9 : chuan(v) === chuan(d); });
  }
  function cham(p, a, v) {
    const trong = v == null || v === '';
    if (p.kind === 'mcq') return { ok: !trong && +v === a.a, ban: trong ? '' : ABC(+v), dung: ABC(a.a) };
    if (p.kind === 'so') return { ok: chamSo(a, v), ban: trong ? '' : String(v), dung: [].concat(a.dap).join(' hoặc ') };
    const P = PL(p.kind);
    if (P && P.cham) return P.cham(p, a, v);
    return { ok: null };
  }

  const api = { rng, maDe, genDe, cham, chamSo, tong, diem, items, bank };
  if (node) { module.exports = api; return; }
  root.ONTHI = api;
  const page = document.body && document.body.dataset.page;
  if (page === 'dethi' || page === 'luyentap') addEventListener('DOMContentLoaded', page === 'dethi' ? trangDe : trangLuyenTap);

  /* ======================= phần dùng chung của giao diện ======================= */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d = x => String(Math.round(x * 100) / 100);
  const $ = s => document.querySelector(s);
  const decorate = el => root.TRANG && root.TRANG.decorate(el);
  const hoi = x => x.qHtml || esc(x.q).replace(/\n/g, '<br>');
  const nhanh = id => (SITE.nhanh || []).find(n => n.id === id) || { id, ten: id };

  // vẽ đề. mode: 'xem' (chỉ đề) | 'giai' (đề + lời giải, trang Đề các năm) | 'lam' (ô trả lời) | 'kq' (bài làm + máy chấm + lời giải + tự chấm)
  function render(e, mode, A = {}, SELF = {}) {
    const code = (s, lang) => `<pre class="code"><code class="${esc(lang || '')}">${esc(s)}</code></pre>`;
    const bc = e.ctx && BOI_CANH[e.ctx];
    let h = `<h2 class="exam-title">${e.head ? esc(e.head) : `${esc(e.ten)} <small class="muted">· ${e.time} phút</small>`}</h2>` +
      (e.luat ? `<p class="muted">(${esc(e.luat)})</p>` : '') +
      (bc ? `<section class="part"><div class="card ctx">${bc.html}</div></section>` : '') +
      (e.ghiChu || []).map(g => `<p class="muted">${esc(g)}</p>`).join('');
    for (const p of e.parts) {
      if (p.phan) h += `<h3 class="sub">${esc(p.phan)}</h3>`;
      if (p.asks) h += `<p>${hoi(p)}</p>`;
      for (const [pp, a] of items(p)) h += cau(pp, a);
    }
    return h;

    function cau(p, a) {
      const id = a.id, v = A[id], P = PL(p.kind), r = mode === 'kq' ? cham(p, a, v) : null;
      let h = `<article class="q" data-id="${esc(id)}"><div class="q-de"><span class="q-id">${esc(id)}</span><div>${hoi(a)} <span class="muted">(${d(a.pts)} điểm)</span>`;
      const thu = mode === 'giai' && (p.kind === 'mcq' || p.kind === 'so'); // trang Đề các năm: bấm chọn là chấm ngay
      if (thu && p.kind === 'mcq') h += `<div class="opts">${a.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${ABC(i)}. ${esc(o)}</button>`).join('')}</div>`;
      else if (thu) h += `<div class="so-in"><label>Đáp số: <input type="text" class="so-v" autocomplete="off"></label>${a.donVi ? ' ' + esc(a.donVi) : ''} <button type="button" class="btn so-go">Kiểm tra</button></div>`;
      else if (p.kind === 'mcq' && mode !== 'lam') h += `<ol class="abc">${a.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol>`;
      h += '</div></div>' + (thu ? '<div class="q-fb" aria-live="polite"></div>' : '');
      if (mode === 'lam') h += `<div class="ans-wrap${p.kind === 'tuluan' ? '' : ' fd-in'}">${input(p, a, v, P)}</div>`;
      if (mode === 'kq') h += '<div class="ans-wrap">' + (r.ok === null
        ? `<div class="blk-h">Bài làm của bạn</div>${v ? `<pre class="code"><code>${esc(v)}</code></pre>` : '<p class="muted">(bỏ trống)</p>'}`
        : `<p class="verdict ${r.ok ? 'ok' : 'bad'}">Máy chấm: ${r.ok ? `đúng (+${d(a.pts)}đ)` : 'sai (0đ)'} – bạn trả lời: ${esc(r.ban || '(bỏ trống)')}; đáp án: ${esc(r.dung)}</p>` +
          (r.luuY ? `<p class="muted">${esc(r.luuY)}</p>` : '')) + '</div>';
      if (mode === 'kq' || mode === 'giai') {
        const tu = p.kind === 'tuluan';
        h += `<details class="sol"><summary>${mode === 'kq' && tu ? 'Xem lời giải + tự chấm' : 'Xem lời giải'}</summary><div class="sol-in">${giai(p, a, P)}` +
          (tu ? (mode === 'kq' ? tick(a) : barem(a)) : '') + '</div></details>';
      }
      return h + '</article>';
    }
    function input(p, a, v, P) {
      const id = esc(a.id);
      if (p.kind === 'mcq') return `<div class="opts-r">${a.opts.map((o, i) =>
        `<label class="chk"><input type="radio" name="r-${id}" data-ans="${id}" value="${i}"${String(v) === String(i) ? ' checked' : ''}><span>${ABC(i)}. ${esc(o)}</span></label>`).join('')}</div>`;
      if (p.kind === 'so') return `<label>Đáp số: <input type="text" data-ans="${id}" value="${esc(v || '')}" autocomplete="off"></label>${a.donVi ? ` <span>${esc(a.donVi)}</span>` : ''}`;
      if (P && P.input) return P.input(p, a, v);
      return `<textarea class="ans" data-ans="${id}" spellcheck="false" aria-label="Trả lời câu ${id}" placeholder="${esc(a.goiY || (a.lang === 'sql' ? 'SELECT …' : 'Trình bày bài làm…'))}">${esc(v || '')}</textarea>`;
    }
    function giai(p, a, P) {
      let h = '';
      if (p.kind === 'mcq') h = `<p><b>Đáp án:</b> ${ABC(a.a)}. ${esc(a.opts[a.a])}</p>`;
      else if (p.kind === 'so') h = `<p><b>Đáp số:</b> ${esc([].concat(a.dap).join(' hoặc '))}${a.donVi ? ' ' + esc(a.donVi) : ''}</p>`;
      else if (P && P.giai) h = P.giai(p, a);
      if (a.code) h += `<div class="blk-h">Lời giải</div>${code(a.code, a.lang)}`;
      (a.alt || []).forEach((x, i) => { h += `<div class="blk-h">Cách viết khác${a.alt.length > 1 ? ' ' + (i + 1) : ''}</div>${code(x, a.lang)}`; });
      if (a.giaiHtml) h += a.giaiHtml;
      if (a.note) h += `<div class="giai"><b>Giải thích.</b> ${esc(a.note)}</div>`;
      if (a.hinh && a.hinh[0] === 'fig') h += `<div class="blk-h">Sơ đồ khối thêm vào</div><div class="fig" data-fig="${esc(a.hinh[1])}"></div>`;
      else if (a.hinh) h += `<div class="blk-h">Chạy từng bước</div>` + a.hinh.slice(1).map(v => `<div class="mp" data-tinh data-mp="${esc(a.hinh[0])}" data-v="${esc(v)}"></div>`).join('');
      if (a.hoc) h += `<p class="hoc-lai">Học lại: <a href="hoc.html#${a.hoc[2]}" target="_blank" rel="noopener">${esc(a.hoc[1])}</a></p>`;
      if (a.dang) h += `<div class="tags"><span class="tag">Dạng: ${esc(a.dang)}</span></div>`;
      return h + `<p class="muted">Nguồn câu: ${esc(a.nguon || p.nguon || (e.tuSinh ? 'câu tự soạn' : e.ten))}</p>`;
    }
    function baremOf(a) { return (a.barem || [['Đúng ý chính như lời giải', 1]]).map(([t, k]) => ({ t, p: k * a.pts })); }
    function barem(a) { return `<div class="giai"><b>Gợi ý chia điểm</b> (tự đề xuất, không phải barem chính thức)<ul class="barem">${baremOf(a).map(x => `<li>${esc(x.t)}: ${d(x.p)}đ</li>`).join('')}</ul></div>`; }
    function tick(a) {
      return `<div class="giai"><b>Tự chấm</b> (tick ý đạt):${baremOf(a).map((x, j) => {
        const on = (SELF[a.id] || []).some(s => s.j === j);
        return `<label class="chk"><input type="checkbox" data-self="${esc(a.id)}" data-j="${j}" data-p="${x.p}"${on ? ' checked' : ''}><span>${esc(x.t)} <b>(${d(x.p)}đ)</b></span></label>`;
      }).join('')}</div>`;
    }
  }

  /* ======================= trang Đề các năm (de-thi.html) ======================= */
  function trangDe() {
    const view = $('#view'), tabs = $('#tabs');
    if (!EXAMS.length) { view.innerHTML = '<p class="card">Chưa có đề nào trong assets/exams.js.</p>'; return; }
    const draw = () => {
      const e = EXAMS.find(x => x.id === decodeURIComponent(location.hash.slice(1)).split('/')[0]) || EXAMS[0]; // #mã-đề hoặc #mã-đề/câu
      tabs.innerHTML = (SITE.nhanh || [{ id: undefined }]).map(n => {
        const ds = EXAMS.filter(x => !n.id || x.nhanh === n.id);
        return ds.length ? (n.ten ? `<span class="muted">${esc(n.ten)}:</span>` : '') + ds.map(x => `<a href="#${esc(x.id)}"${x === e ? ' class="on" aria-current="true"' : ''}>${esc(x.ma || x.ten)}</a>`).join('') : '';
      }).join('');
      const M = {}, st = {}; // câu máy chấm được: id → [câu cha, ý]; st: id → đúng/sai
      for (const p of e.parts) for (const [pp, a] of items(p)) if (pp.kind === 'mcq' || pp.kind === 'so') M[a.id] = [pp, a];
      const ids = Object.keys(M), max = ids.reduce((s, k) => s + M[k][1].pts, 0);
      view.innerHTML = `<p><button type="button" class="btn toggle-all">Mở tất cả lời giải</button> <a class="btn" href="luyen-tap.html#thithu">Làm đề này có đồng hồ</a></p>` +
        (ids.length ? `<div class="dt-bar"><span id="dt-txt"></span><span class="bar" aria-hidden="true"><i id="dt-fill"></i></span><button type="button" class="btn" id="dt-reset">Làm lại</button></div>` : '') +
        render(e, 'giai');
      document.title = `${e.ten} + lời giải – ${SITE.ten || ''}`;
      const bar = () => {
        if (!ids.length) return;
        const xong = Object.keys(st), dung = xong.filter(k => st[k]), pts = dung.reduce((s, k) => s + M[k][1].pts, 0);
        $('#dt-txt').innerHTML = `Đã làm <b>${xong.length}/${ids.length}</b> câu · đúng <b>${dung.length}</b> · <b>${d(pts)}</b>/${d(max)} điểm` +
          (xong.length === ids.length ? ' <span class="dt-done">Xong đề!</span>' : '') + (max < tong(e.parts) ? ' <span class="muted">(chưa tính tự luận)</span>' : '');
        $('#dt-fill').style.width = `${xong.length * 100 / ids.length}%`;
      };
      const traLoi = b => {
        const art = b.closest('article.q'), id = art && art.dataset.id;
        if (!M[id] || id in st) return;
        const [p, a] = M[id];
        let r;
        if (p.kind === 'mcq') {
          r = cham(p, a, b.dataset.i);
          art.querySelectorAll('.opt').forEach((x, j) => { x.disabled = true; if (j === a.a) x.classList.add('right'); });
          if (!r.ok) b.classList.add('wrong');
        } else {
          const inp = art.querySelector('.so-v');
          if (!inp.value.trim()) { inp.focus(); return; }
          r = cham(p, a, inp.value);
          inp.disabled = art.querySelector('.so-go').disabled = true;
        }
        st[id] = r.ok;
        art.classList.add('done', r.ok ? 'ok' : 'bad');
        art.querySelector('.q-fb').innerHTML = `<p class="verdict ${r.ok ? 'ok' : 'bad'}">${r.ok ? `Đúng! +${d(a.pts)} điểm` : `Sai – đáp án đúng: ${esc(r.dung)}`}</p>`;
        const sol = art.querySelector('details.sol');
        if (sol) sol.open = true;
        bar();
      };
      view.onclick = ev => { const b = ev.target.closest('.opt, .so-go'); if (b && !b.disabled) traLoi(b); if (ev.target.id === 'dt-reset') draw(); };
      view.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('.so-v')) traLoi(ev.target); };
      bar();
      decorate(view);
    };
    const toiCau = () => { // link từ bảng thống kê trang Học: cuộn tới đúng câu
      const cau = decodeURIComponent(location.hash).split('/')[1], art = cau && view.querySelector(`article.q[data-id="${CSS.escape(cau)}"]`);
      if (art) { art.classList.add('toi'); art.scrollIntoView({ block: 'center', behavior: 'instant' }); } else scrollTo(0, 0);
    };
    addEventListener('hashchange', () => { draw(); toiCau(); });
    draw(); if (location.hash.includes('/')) toiCau();
  }

  /* ======================= trang Luyện tập (luyen-tap.html) =======================
     localStorage[KEY] = { quiz: {id: {ok, n, t}}, may: {examId/câu: {ok, t, nhan}}, runs: [{ id, code, khung, score, max, t, answers, self, auto }],
       live: { examId, code, khung, answers, endsAt } | null }
     KEY riêng từng web (SITE.id): mọi web trên cùng tên miền github.io dùng chung localStorage. */
  function trangLuyenTap() {
    const KEY = `onthi.${SITE.id || 'web'}.v1`;
    const QB = Object.fromEntries(QUIZ.map(q => [q.id, q]));
    const empty = () => ({ quiz: {}, may: {}, runs: [], live: null });
    const load = () => { try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); } catch (e) { return empty(); } };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* hết chỗ / chế độ riêng tư */ } };
    let S = load(), ses = null;
    const view = $('#view'), tabsEl = $('#tabs');
    const head = (t, sub) => `<h2 class="exam-title">${t}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}`;
    const examOf = r => { try { return r.code ? genDe(r.khung, r.code) : EXAMS.find(e => e.id === (r.examId || r.id)); } catch (err) { return null; } };
    const left = () => { const s = Math.max(0, Math.ceil((S.live.endsAt - Date.now()) / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
    const chs = SITE.chuong || [...new Set(QUIZ.map(q => q.ch))].sort((a, b) => a - b).map(so => ({ so, ten: '' }));
    const chTen = c => `Chương ${c.so}${c.ten ? ' – ' + c.ten : ''}`;

    const TABS = [['quiz', 'Trắc nghiệm'], ['thithu', 'Thi thử đề thật'], ['gen', 'Gen đề mới'], ['sai', 'Câu sai'], ['thongke', 'Thống kê']];
    let tab = 'quiz';
    function veTabs(name = tab) {
      tab = name;
      tabsEl.innerHTML = TABS.map(([id, t]) => `<a href="#${id}"${id === name ? ' class="on" aria-current="true"' : ''}>${t}${id === 'sai' ? ` (${QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok).length})` : ''}</a>`).join('');
    }
    function route() {
      S = load();
      if (S.live && S.live.endsAt <= Date.now()) return submit();
      const [name, arg] = (location.hash.slice(1) || 'quiz').split('-k');
      veTabs(name);
      view.onclick = view.oninput = view.onchange = null;
      const le = S.live && examOf(S.live);
      const banner = S.live && name !== 'lam'
        ? `<div class="howto">Bạn đang làm dở <b>${esc(le ? le.ten : S.live.examId)}</b> – còn <b class="live-left">${left()}</b>. <a class="btn primary" href="#lam">Tiếp tục làm bài</a></div>` : '';
      ({ quiz: pageQuiz, thithu: pageThiThu, gen: pageGen, sai: pageSai, thongke: pageThongKe, lam: pageLam,
        ketqua: () => pageKetQua(arg === undefined ? S.runs.length - 1 : +arg) }[name] || pageQuiz)();
      if (banner) view.insertAdjacentHTML('afterbegin', banner);
      decorate(view);
    }
    addEventListener('hashchange', route);
    setInterval(() => {
      if (!S.live) return;
      if (S.live.endsAt <= Date.now()) return submit();
      document.querySelectorAll('.live-left, #clock').forEach(el => { el.textContent = left(); });
      const c = $('#clock'); if (c) c.classList.toggle('low', S.live.endsAt - Date.now() < 5 * 60000);
    }, 1000);

    /* ---------- 1. trắc nghiệm theo chương ---------- */
    function pageQuiz() {
      if (!QUIZ.length) { view.innerHTML = head('Trắc nghiệm theo chương') + '<p class="card">Chưa có câu trắc nghiệm nào trong assets/quiz-data.js.</p>'; return; }
      view.innerHTML = head('Trắc nghiệm theo chương', 'Chọn chương và số câu. Bấm một phương án là biết đúng/sai ngay, kèm giải thích và nguồn. Câu làm sai tự vào mục “Câu sai”; câu chưa làm được ưu tiên ra trước.') +
        `<div class="card ctrl"><label>Chương <select id="q-ch"><option value="">Tất cả các chương</option>${chs.map(c => `<option value="${c.so}">${esc(chTen(c))} (${QUIZ.filter(q => q.ch === c.so).length} câu)</option>`).join('')}</select></label>` +
        `<label>Số câu <select id="q-n"><option>10</option><option>20</option><option>30</option></select></label><button type="button" class="btn primary" id="q-go">Bắt đầu</button></div><div id="q-list"></div>`;
      $('#q-go').onclick = () => {
        const ch = $('#q-ch').value, n = +$('#q-n').value;
        const pool = QUIZ.filter(q => !ch || q.ch === +ch).map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        ses = { ids: pool.sort((a, b) => ((S.quiz[a.id] || {}).n || 0) - ((S.quiz[b.id] || {}).n || 0)).slice(0, n).map(q => q.id), done: {} };
        drawQuiz();
      };
      if (ses) drawQuiz();
    }
    function drawQuiz() {
      const box = $('#q-list');
      box.innerHTML = `<p class="muted" id="q-prog" aria-live="polite"></p>` + ses.ids.map((id, k) => {
        const q = QB[id], done = ses.done[id] !== undefined;
        return `<article class="q${done ? ' done' : ''}" data-id="${esc(id)}"><div class="q-de"><span class="q-id">${k + 1}</span><div style="flex:1">` +
          `<span class="tag">Ch${q.ch}${q.topic ? ' · ' + esc(q.topic) : ''}</span><p>${esc(q.q).replace(/\n/g, '<br>')}</p><div class="opts">` +
          q.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"${done ? ' disabled' : ''}>${ABC(i)}. ${esc(o)}</button>`).join('') +
          `</div><div class="q-ex"></div></div></div></article>`;
      }).join('');
      box.onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) answer(b); };
      prog();
    }
    function answer(b) {
      const art = b.closest('article'), id = art.dataset.id, q = QB[id], ok = +b.dataset.i === q.a;
      art.classList.add('done');
      art.querySelectorAll('.opt').forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      art.querySelector('.q-ex').innerHTML = `<p class="verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Đúng' : 'Sai – đáp án đúng là ' + ABC(q.a)}</p><p>${esc(q.ex)}</p>${q.src ? `<p class="muted">Nguồn: ${esc(q.src)}</p>` : ''}`;
      S = load();
      S.quiz[id] = { ok, n: ((S.quiz[id] || {}).n || 0) + 1, t: Date.now() };
      ses.done[id] = ok;
      save(); prog(); veTabs(); // cập nhật số trên tab Câu sai
    }
    function prog() {
      const n = Object.keys(ses.done).length, ok = Object.values(ses.done).filter(Boolean).length, p = $('#q-prog');
      p.innerHTML = n < ses.ids.length ? `Đã làm ${n}/${ses.ids.length} câu · đúng ${ok}`
        : `<b>Xong: đúng ${ok}/${ses.ids.length} câu.</b> <button type="button" class="btn" id="q-more">Làm tiếp bộ khác</button>`;
      const m = $('#q-more'); if (m) m.onclick = () => { ses = null; pageQuiz(); };
    }

    /* ---------- 2. câu sai ---------- */
    function pageSai() {
      const wrong = QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok), mw = Object.values(S.may).filter(x => !x.ok);
      let h = head('Câu sai', 'Câu trắc nghiệm làm sai ở lần gần nhất (làm lại đúng sẽ tự rời khỏi danh sách) và câu máy chấm sai trong các lần thi thử.');
      if (!wrong.length && !mw.length) h += '<p class="card">Chưa có câu sai nào.</p>';
      if (wrong.length) h += `<p><button type="button" class="btn primary" id="s-redo">Làm lại ${wrong.length} câu sai</button></p>` +
        wrong.map(q => `<article class="q"><div class="q-de"><span class="q-id">Ch${q.ch}</span><div><p>${esc(q.q).replace(/\n/g, '<br>')}</p>` +
          `<p><b>Đáp án đúng:</b> ${ABC(q.a)}. ${esc(q.opts[q.a])}</p><p class="muted">${esc(q.ex)}</p></div></div></article>`).join('');
      if (mw.length) h += `<h3 class="sub">Câu máy chấm sai trong thi thử</h3><ul>${mw.map(x => `<li>${esc(x.nhan)}</li>`).join('')}</ul>`;
      view.innerHTML = h;
      const r = $('#s-redo');
      if (r) r.onclick = () => { ses = { ids: wrong.map(q => q.id), done: {} }; location.hash = '#quiz'; };
    }

    /* ---------- 3. thống kê ---------- */
    function pageThongKe() {
      const rows = chs.map(c => {
        const all = QUIZ.filter(q => q.ch === c.so), tried = all.filter(q => S.quiz[q.id]), ok = tried.filter(q => S.quiz[q.id].ok).length;
        return `<tr><td>${esc(chTen(c))}</td><td>${ok}/${tried.length}</td><td>${tried.length ? Math.round(ok * 100 / tried.length) + '%' : '–'}</td><td>${tried.length}/${all.length}</td></tr>`;
      }).join('');
      const mk = Object.values(S.may), mok = mk.filter(x => x.ok).length;
      let h = head('Thống kê', 'Lưu trên trình duyệt này (localStorage), không gửi đi đâu.') +
        `<div class="tbl-scroll"><table class="mini"><tr><th>Trắc nghiệm</th><th>Đúng / đã làm</th><th>Tỉ lệ</th><th>Đã làm / tổng</th></tr>${rows}</table></div>` +
        `<p>Câu máy chấm trong thi thử: <b>${mok}/${mk.length}</b> câu đúng.</p><h3 class="sub">Lịch sử thi thử</h3>`;
      h += S.runs.length ? `<div class="tbl-scroll"><table class="mini"><tr><th>Lúc nộp</th><th>Đề</th><th>Điểm</th><th></th></tr>` +
        S.runs.map((r, i) => [r, i]).reverse().map(([r, i]) => { const e = examOf(r);
          return `<tr><td>${new Date(r.t).toLocaleString('vi-VN')}</td><td>${esc(e ? e.ten : r.id)}</td><td><b>${d(r.score)}</b>/${d(r.max)}</td><td><a href="#ketqua-k${i}">Xem lại</a></td></tr>`; }).join('') + '</table></div>'
        : '<p class="muted">Chưa có lần thi thử nào.</p>';
      h += `<p style="margin-top:28px"><button type="button" class="btn" id="clear">Xóa tiến độ</button> <span class="muted">Xóa trắc nghiệm, thống kê, lịch sử và bài đang làm dở; giữ chế độ sáng/tối.</span></p>`;
      view.innerHTML = h;
      const b = $('#clear');
      b.onclick = () => { // bấm 2 lần thay cho confirm(): confirm() bị chặn trong khung xem artifact và khó dùng trên điện thoại
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để xóa hết (không khôi phục được)'; b.classList.add('primary'); return; }
        localStorage.removeItem(KEY); ses = null; route();
      };
    }

    /* ---------- 4. chọn đề thật / gen đề ---------- */
    function start(e) {
      S = load();
      if (S.live) return route();
      S.live = { examId: e.id, code: e.code || null, khung: e.khung || null, answers: {}, endsAt: Date.now() + e.time * 60000 };
      save();
      location.hash = '#lam';
    }
    function pageThiThu() {
      let h = head('Thi thử với đề thật', 'Làm bài có đồng hồ đếm ngược; bài làm lưu liên tục (tải lại trang không mất). Hết giờ bài tự nộp. Sau khi nộp: câu trắc nghiệm, đáp số và câu của mô-đun được máy chấm; câu tự luận tự chấm theo gợi ý chia điểm.');
      if (!EXAMS.length) h += '<p class="card">Chưa có đề nào trong assets/exams.js.</p>';
      for (const n of SITE.nhanh || [{}]) {
        const ds = EXAMS.filter(e => !n.id || e.nhanh === n.id);
        if (ds.length) h += (n.ten ? `<h3 class="sub">${esc(n.ten)}</h3>` : '') + `<div class="picks">${ds.map(e => `<button type="button" class="btn" data-id="${esc(e.id)}">${esc(e.ten)} <small>· ${e.time}′</small></button>`).join('')}</div>`;
      }
      view.innerHTML = h;
      view.onclick = ev => { const b = ev.target.closest('button[data-id]'); if (b) start(EXAMS.find(e => e.id === b.dataset.id)); };
    }
    const randCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    function pageGen() {
      if (!KHUNG.length) { view.innerHTML = head('Gen đề mới') + '<p class="card">Chưa có khung đề nào trong assets/bank.js.</p>'; return; }
      view.innerHTML = head('Gen đề mới', 'Đề ghép theo khung đề thật từ ngân hàng câu (đề các năm + câu tự soạn). Cùng khung và cùng mã đề luôn ra cùng một đề – gửi mã cho bạn bè để làm chung một đề.') +
        `<div class="card ctrl"><label>Khung đề <select id="g-k">${KHUNG.map(k => `<option value="${esc(k.id)}">${esc(k.ten)} (${k.time}′)</option>`).join('')}</select></label>` +
        `<label>Mã đề <input type="text" id="g-code" value="${randCode()}" maxlength="20" autocomplete="off"></label>` +
        `<button type="button" class="btn" id="g-rand">Mã ngẫu nhiên</button><button type="button" class="btn primary" id="g-go">Tạo đề</button></div><div id="g-out"></div>`;
      $('#g-rand').onclick = () => { $('#g-code').value = randCode(); };
      $('#g-go').onclick = () => {
        let e;
        try { e = genDe($('#g-k').value, $('#g-code').value); }
        catch (err) { $('#g-out').innerHTML = `<p class="verdict bad">${esc(err.message)}</p>`; return; }
        $('#g-out').innerHTML = `<p><button type="button" class="btn primary" id="g-start">Bắt đầu làm bài (${e.time} phút)</button></p>` + render(e, 'xem');
        $('#g-start').onclick = () => start(e);
        decorate(view);
      };
    }

    /* ---------- 5. làm bài ---------- */
    function pageLam() {
      const e = S.live && examOf(S.live);
      if (!e) { view.innerHTML = '<p class="card">Không có bài đang làm. Chọn đề ở mục <a href="#thithu">Thi thử</a> hoặc <a href="#gen">gen đề mới</a>.</p>'; return; }
      view.innerHTML = `<div class="timer-bar"><b>${esc(e.ten)}</b><span class="clock" id="clock">${left()}</span>` +
        `<button type="button" class="btn primary" id="nop">Nộp bài</button></div>` + render(e, 'lam', S.live.answers);
      view.oninput = view.onchange = ev => {
        const el = ev.target.closest('[data-ans]');
        if (!el) return;
        S = load(); // đọc lại trước khi ghi để không đè tiến độ tab khác
        if (!S.live) return;
        S.live.answers[el.dataset.ans] = el.value;
        save();
      };
      const nop = $('#nop');
      nop.onclick = () => {
        if (nop.dataset.sure !== '1') { nop.dataset.sure = '1'; nop.textContent = 'Bấm lần nữa để nộp'; return; }
        submit();
      };
    }
    function submit() {
      S = load();
      const L = S.live;
      if (!L) return route();
      const e = examOf(L), t = Date.now();
      S.live = null;
      if (e) {
        const run = { id: e.id, code: L.code, khung: L.khung, score: 0, max: tong(e.parts), t, answers: L.answers, self: {}, auto: 0 };
        for (const p of e.parts) for (const [pp, a] of items(p)) {
          const r = cham(pp, a, L.answers[a.id]);
          if (r.ok === null) continue;
          if (r.ok) run.auto += a.pts;
          S.may[`${e.id}/${a.id}`] = { ok: r.ok, t, nhan: `${e.ten} – câu ${a.id}` };
        }
        run.score = run.auto;
        S.runs.push(run);
      }
      save();
      if (location.hash === '#ketqua') route(); else location.hash = '#ketqua';
    }

    /* ---------- 6. kết quả + tự chấm ---------- */
    function pageKetQua(i) {
      const run = S.runs[i], e = run && examOf(run);
      if (!run) { view.innerHTML = '<p class="card">Chưa có bài nộp nào.</p>'; return; }
      if (!e) { view.innerHTML = `<p class="card">Không dựng lại được đề ${esc(run.id)} (dữ liệu đề đã đổi). Điểm đã lưu: ${d(run.score)}/${d(run.max)}.</p>`; return; }
      const self = () => Object.values(run.self).flat().reduce((s, x) => s + x.p, 0);
      view.innerHTML = `<div class="card"><p>${esc(e.ten)} · nộp lúc ${new Date(run.t).toLocaleString('vi-VN')}</p>` +
        `<p><span class="score" id="diem">${d(run.score)}</span> / ${d(run.max)} điểm</p>` +
        `<p class="muted">Máy chấm: ${d(run.auto)}đ · Tự chấm: <b id="tc">${d(self())}</b>đ – mở lời giải từng câu tự luận, đối chiếu bài làm rồi tick các ý đạt. Điểm tự chấm là ước lượng theo gợi ý chia điểm tự đề xuất, không phải barem chính thức.</p>` +
        `<p><a class="btn" href="#thongke">Lịch sử thi thử</a></p></div>` + render(e, 'kq', run.answers, run.self);
      view.onchange = ev => {
        const c = ev.target.closest('input[data-self]');
        if (!c) return;
        S = load();
        const r = S.runs[i], id = c.dataset.self;
        r.self[id] = [...view.querySelectorAll(`input[data-self="${CSS.escape(id)}"]:checked`)].map(x => ({ j: +x.dataset.j, p: +x.dataset.p }));
        r.score = r.auto + Object.values(r.self).flat().reduce((s, x) => s + x.p, 0);
        save();
        Object.assign(run, r);
        $('#diem').textContent = d(r.score); $('#tc').textContent = d(self());
      };
    }

    route();
  }
})(typeof window !== 'undefined' ? window : globalThis);
