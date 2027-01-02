/* Dùng chung mọi trang: tô màu code, nút Copy, mục lục, nút mở/đóng tất cả lời giải. Không thư viện, chạy offline.
   Trang vẽ nội dung động (de-thi.html, luyen-tap.html) gọi lại window.TRANG.decorate(khung) sau mỗi lần vẽ. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- tô màu cú pháp SQL (khối <code class="sql">) ----------------
     shortcut: chỉ tô màu SQL; môn khác (C/C++, Python, MIPS…) hiện code chữ thường – thêm bộ từ khóa vào LANG khi cần. */
  const KW = new Set(('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN EXISTS ALL ANY SOME AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS ' +
    'GROUP BY HAVING ORDER ASC DESC DISTINCT TOP WITH TIES PERCENT UNION INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER ' +
    'DROP TABLE DATABASE USE PRIMARY KEY FOREIGN REFERENCES CONSTRAINT CHECK UNIQUE DEFAULT FOR ADD COLUMN IDENTITY CASCADE TRIGGER AFTER ' +
    'INSTEAD OF BEGIN END IF ELSE WHILE DECLARE RETURN RETURNS PROCEDURE PROC FUNCTION EXEC EXECUTE VIEW GO CASE WHEN THEN TRY CATCH ' +
    'TRANSACTION TRAN ROLLBACK COMMIT PRINT RAISERROR THROW NOCHECK ENABLE DISABLE TRUNCATE NOCOUNT DATEFORMAT DMY BREAK CONTINUE').split(' '));
  const TY = new Set('char varchar nchar nvarchar int tinyint smallint bigint money smallmoney float real numeric decimal date datetime smalldatetime datetime2 time bit max'.split(' '));
  const FN = new Set(('COUNT SUM AVG MIN MAX YEAR MONTH DAY GETDATE DATEDIFF DATEADD DATEPART DATENAME EOMONTH CONVERT CAST FORMAT ISNULL COALESCE ' +
    'NULLIF IIF UPPER LOWER LEN LEFT RIGHT SUBSTRING CHARINDEX REVERSE REPLACE LTRIM RTRIM TRIM CONCAT ROUND FLOOR CEILING ABS ' +
    'ERROR_MESSAGE ERROR_NUMBER ERROR_LINE UPDATE DB_ID').split(' '));
  function hl(src) {
    const re = /(--[^\n]*|\/\*[\s\S]*?\*\/)|(N?'(?:[^']|'')*')|(@@?\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=(\s*\())?/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      const [tok, cmt, str, v, num, word, paren] = m;
      let cls = '';
      if (cmt) cls = 'c'; else if (str) cls = 's'; else if (v) cls = 'v'; else if (num) cls = 'n';
      else if (word) {
        const U = word.toUpperCase();
        if (paren !== undefined && FN.has(U)) cls = 'f';
        else if (KW.has(U)) cls = 'k';
        else if (TY.has(word.toLowerCase())) cls = 't';
        else if (/^sp_/i.test(word)) cls = 'f';
      }
      out += cls ? `<span class="${cls}">${esc(tok)}</span>` : esc(tok);
    }
    return out + esc(src.slice(last));
  }

  // tô màu + nút Copy cho khối code trong root (mỗi khối chỉ xử lý 1 lần)
  const decorate = (root = document) => {
    $$('code.sql:not([data-hl])', root).forEach(c => { c.innerHTML = hl(c.textContent); c.dataset.hl = '1'; });
    $$('pre.code:not([data-copy])', root).forEach(p => {
      p.dataset.copy = '1';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText($('code', p).textContent); b.textContent = 'Đã copy'; }
        catch (e) { b.textContent = 'Không copy được'; }
        setTimeout(() => { b.textContent = 'Copy'; }, 1400);
      });
      p.appendChild(b);
    });
    if (window.HINH) window.HINH.ve(root);
    if (window.MP) window.MP.ve(root);
    reveal(root);
  };

  /* ---------------- hiện dần khi cuộn tới (tắt nếu người dùng chọn giảm chuyển động) ---------------- */
  const io = !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window &&
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
  function reveal(root) {
    if (!io) return;
    $$('.card, article.q, .tile, .door, .fig-box, .tip, .trap, .note, .vd, .lesson > h2, .lesson > p, .lesson > .tbl-scroll', root)
      .filter(el => !el.classList.contains('rv')).forEach(el => {
        el.classList.add('rv');
        if (el.matches('.tile, .door')) el.style.setProperty('--d', `${[...el.parentNode.children].indexOf(el) * 70}ms`); // các ô hiện lần lượt
        io.observe(el);
      });
  }
  decorate();
  window.TRANG = { decorate };

  /* ---------------- nút mở/đóng tất cả lời giải (class toggle-all) ---------------- */
  document.addEventListener('click', e => {
    const ta = e.target.closest('.toggle-all');
    if (!ta) return;
    const open = ta.dataset.open !== '1';
    $$('details.sol').forEach(d => { d.open = open; });
    ta.dataset.open = open ? '1' : '';
    ta.textContent = open ? 'Đóng tất cả lời giải' : 'Mở tất cả lời giải';
  });

  /* ---------------- mục lục: đánh dấu mục đang đọc + menu mobile ---------------- */
  const toc = $('.toc');
  if (toc) {
    const links = $$('a[href^="#"]', toc);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
    const mb = $('.menu-btn');
    if (mb) mb.addEventListener('click', () => { const o = toc.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    links.forEach(a => a.addEventListener('click', () => toc.classList.remove('open')));
  }
})();
