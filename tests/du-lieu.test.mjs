// Test dữ liệu + trang của 1 web tạo từ skill. Chạy qua scripts/kiem-tra.mjs <thư mục web> (biến môi trường WEB).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const WEB = process.env.WEB;
if (!WEB) test('dữ liệu web', { skip: 'chưa chỉ thư mục web: node scripts/kiem-tra.mjs <thư mục web>' }, () => {});
else kiemTra();

function kiemTra() {
  const require = createRequire(import.meta.url);
  const A = f => path.join(WEB, 'assets', f);
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(WEB).filter(f => /\.(html|js|css|md)$/.test(f));
  const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); // git trên Windows (autocrlf) checkout ra CRLF
  // mô-đun môn (assets/mod-*.js) đăng ký dạng câu vào globalThis.PLUGINS, nạp trước engine
  for (const f of fs.readdirSync(path.join(WEB, 'assets')).filter(f => /^mod-.*\.js$/.test(f))) require(A(f));
  const PL = globalThis.PLUGINS || {};
  const { SITE } = require(A('site.js')), { QUIZ } = require(A('quiz-data.js')), { EXAMS, BOI_CANH } = require(A('exams.js')), { BANK, KHUNG } = require(A('bank.js'));
  const E = require(A('on-thi.js'));
  const NHANH = new Set((SITE.nhanh || []).map(n => n.id));
  const KIND = new Set(['mcq', 'so', 'tuluan', ...Object.keys(PL)]);
  const near = (x, y) => Math.abs(x - y) < 1e-9;

  test('không còn chỗ {{…}} chưa thay, không có watermark tài liệu', () => {
    for (const f of files) {
      const s = read(f), rel = path.relative(WEB, f);
      assert.doesNotMatch(s, /\{\{[A-Z_]+\}\}/, `${rel} còn token chưa thay`);
      assert.doesNotMatch(s, /downloaded by|studocu|lOMoARcPSD/i, `${rel} có dòng watermark của file tải về – xóa đi (thông tin cá nhân người khác)`);
    }
  });

  test('SITE: id, tên, chương, nhóm đề, menu hợp lệ', () => {
    assert.match(SITE.id, /^[a-z0-9-]+$/, 'SITE.id chỉ gồm chữ thường không dấu, số, gạch nối');
    assert.ok(SITE.ten && SITE.mon, 'thiếu SITE.ten / SITE.mon');
    assert.ok(SITE.thangDiem > 0);
    const so = (SITE.chuong || []).map(c => c.so);
    assert.equal(new Set(so).size, so.length, 'trùng số chương');
    assert.equal(NHANH.size, (SITE.nhanh || []).length, 'trùng id nhóm đề');
    const hrefs = (SITE.nav || []).flatMap(n => n.items || [n]).map(n => n.href).filter(h => h && !/^(https?:|#)/.test(h));
    for (const h of hrefs) assert.ok(fs.existsSync(path.join(WEB, h.split('#')[0])), `menu trỏ tới file không có: ${h}`);
  });

  test('QUIZ: id không trùng, chương có thật, đáp án hợp lệ, phương án khác nhau', () => {
    const ids = QUIZ.map(q => q.id), chs = new Set((SITE.chuong || []).map(c => c.so));
    assert.equal(new Set(ids).size, ids.length, 'trùng id câu trắc nghiệm');
    for (const q of QUIZ) {
      const m = `câu ${q.id}`;
      assert.ok(q.q && q.ex, `${m}: thiếu đề (q) hoặc giải thích (ex)`);
      assert.ok(!chs.size || chs.has(q.ch), `${m}: chương ${q.ch} không có trong SITE.chuong`);
      assert.ok(Array.isArray(q.opts) && q.opts.length >= 2, `${m}: cần ít nhất 2 phương án`);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, `${m}: a ngoài phạm vi`);
      const n = q.opts.map(o => String(o).trim().toLowerCase());
      assert.equal(new Set(n).size, n.length, `${m}: có 2 phương án giống nhau`);
    }
  });

  function kiemCau(p, a, m, nganHang) {
    assert.ok(KIND.has(p.kind), `${m}: dạng '${p.kind}' chưa có (chưa nạp mô-đun?)`);
    if (!nganHang || a.pts !== undefined) assert.ok(a.pts > 0, `${m}: thiếu điểm (pts)`); // câu ngân hàng được lấy điểm từ ô khung đề
    assert.ok(a.q || a.qHtml, `${m}: thiếu đề`);
    if (p.kind === 'mcq') assert.ok(Array.isArray(a.opts) && Number.isInteger(a.a) && a.a >= 0 && a.a < a.opts.length, `${m}: opts / a sai`);
    if (p.kind === 'so') assert.ok(a.dap !== undefined && [].concat(a.dap).length, `${m}: thiếu đáp số (dap)`);
    if (p.kind === 'tuluan') {
      assert.ok(a.code || a.giaiHtml || a.note, `${m}: câu tự luận chưa có lời giải (code / giaiHtml / note)`);
      if (a.barem) assert.ok(near(a.barem.reduce((s, x) => s + x[1], 0), 1), `${m}: gợi ý chia điểm phải cộng đủ 1`);
    }
    if (PL[p.kind]) { assert.doesNotThrow(() => PL[p.kind].giai(p, a), `${m}: mô-đun không giải được`); assert.equal(typeof E.cham(p, a, '').ok, 'boolean', `${m}: mô-đun không chấm được`); }
  }

  test('EXAMS: id không trùng, nhóm và bối cảnh có thật, câu hợp lệ, đủ điểm', () => {
    const ids = EXAMS.map(e => e.id);
    assert.equal(new Set(ids).size, ids.length, 'trùng id đề');
    for (const e of EXAMS) {
      assert.ok(e.ten && e.time > 0, `${e.id}: thiếu tên / thời gian`);
      assert.ok(!NHANH.size || NHANH.has(e.nhanh), `${e.id}: nhóm '${e.nhanh}' không có trong SITE.nhanh`);
      assert.ok(!e.ctx || BOI_CANH[e.ctx], `${e.id}: bối cảnh '${e.ctx}' không có trong BOI_CANH`);
      const its = e.parts.flatMap(E.items), cid = its.map(([, a]) => a.id);
      assert.equal(new Set(cid).size, cid.length, `${e.id}: trùng id câu`);
      for (const [p, a] of its) kiemCau(p, a, `${e.id} câu ${a.id}`);
      assert.ok(near(E.tong(e.parts), e.tongDiem ?? SITE.thangDiem), `${e.id}: tổng điểm ${E.tong(e.parts)} ≠ ${e.tongDiem ?? SITE.thangDiem}`);
    }
  });

  test('BANK: id không trùng, ref tìm được câu, có nhãn, câu hợp lệ', () => {
    const B = E.bank(), ids = B.map(b => b.id);
    assert.equal(new Set(ids).size, ids.length, 'trùng id câu trong ngân hàng');
    for (const b of B) {
      assert.ok(Array.isArray(b.tags) && b.tags.length, `${b.id}: thiếu tags`);
      assert.ok(!b.ctx || BOI_CANH[b.ctx], `${b.id}: bối cảnh '${b.ctx}' không có`);
      for (const [p, a] of E.items(b)) kiemCau(p, a, `ngân hàng ${b.id}`, true);
    }
  });

  test('KHUNG: 30 mã đề đều gen được, cùng mã cùng đề, đủ điểm, không trùng câu', () => {
    for (const K of KHUNG) {
      assert.ok(!NHANH.size || NHANH.has(K.nhanh), `khung ${K.id}: nhóm '${K.nhanh}' không có`);
      for (let i = 0; i < 30; i++) {
        const e = E.genDe(K.id, 'T' + i);
        assert.deepEqual(E.genDe(K.id, 'T' + i), e, `khung ${K.id}: cùng mã ra đề khác nhau`);
        assert.ok(near(E.tong(e.parts), SITE.thangDiem), `khung ${K.id}: tổng điểm ${E.tong(e.parts)} ≠ ${SITE.thangDiem}`);
        const goc = e.parts.filter(p => p.goc).map(p => p.goc);
        assert.equal(new Set(goc).size, goc.length, `khung ${K.id} mã T${i}: trùng câu`);
      }
    }
  });

  test('link nội bộ trỏ tới file có thật, link de-thi.html#… trỏ tới đề có thật', () => {
    for (const f of files.filter(f => f.endsWith('.html'))) {
      const rel = path.relative(WEB, f);
      for (const [, u] of read(f).matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (/^(https?:|mailto:|#|data:|javascript:)/.test(u)) continue;
        const [file, hash] = u.split('#');
        assert.ok(fs.existsSync(path.join(path.dirname(f), file)), `${rel}: link tới file không có: ${u}`);
        if (file === 'de-thi.html' && hash) { // #mã-đề hoặc #mã-đề/câu
          const [de, cau] = decodeURIComponent(hash).split('/'), e = EXAMS.find(e => e.id === de);
          assert.ok(e && (!cau || e.parts.some(p => String(p.id) === cau)), `${rel}: không có đề hoặc câu '${hash}'`);
        }
      }
    }
  });
}
