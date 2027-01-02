// Kiểm phần mô phỏng (assets/mo-phong.js) và trang Học. Chạy: node --test tests/hoc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const MP = require('../assets/mo-phong.js'), { EXAMS, PHAN_LOAI } = require('../assets/exams.js');
const goc = fileURLToPath(new URL('..', import.meta.url)), hoc = readFileSync(new URL('../hoc.html', import.meta.url), 'utf8');

// các số có trong một phương án: 0x…, …₁₆, …₈, chuỗi bit, số thập phân
function cacSo(s) {
  return String(s).replace(/<[^>]+>/g, '').split(/,|;|\/| và /).map(x => x.trim()).filter(Boolean).map(x => {
    const t = x.replace(/\s|ps|ns/g, '');
    if (/^0x[0-9a-f]+$/i.test(t)) return parseInt(t, 16);
    if (/^[0-9a-f]+₁₆$/i.test(t)) return parseInt(t, 16);
    if (/^[0-7]+₈$/.test(t)) return parseInt(t, 8);
    if (/^[01]{6,}₂?$/.test(t)) return parseInt(t, 2);
    return /^\d+$/.test(t) ? Number(t) : NaN;
  });
}

test('hình trong lời giải cho ra đúng đáp án của câu', () => {
  let dem = 0;
  for (const e of EXAMS) for (const p of e.parts.filter(p => p.hinh && p.hinh[0] !== 'fig')) {
    const [loai, ...ds] = p.hinh, ten = `${e.id}/${p.id}`;
    const ra = ds.map(v => MP.UI[loai].xem(v.split('|'))); // không được ném lỗi
    if (p.kind === 'tuluan') continue;
    const dung = p.kind === 'so' ? [].concat(p.dap)[0] : p.opts[p.a];
    if (/không có phương án|khác/i.test(dung) || ten === 'lt-1819-1/1') continue;
    const can = cacSo(dung), v = ds[0].split('|');
    let co;
    if (loai === 'nhan') { const r = MP.nhan(+v[0], +v[1], +v[2])[+v[3]]; co = [r.md, r.mr, r.p]; }
    else if (loai === 'chia') { const r = MP.chia(+v[0], +v[1], +v[2])[+v[3]]; co = [r.d, r.q, r.r]; }
    else if (loai === 'duong') { const t = Object.fromEntries(MP.KHOI.map(([k], i) => [k, +v[i]])); co = [MP.tong(v[6] === 'lwmux' ? MP.DUONG_MUX : MP.DUONG[v[6]], t)]; }
    else if (loai === 'pipe') {
      const r = ds.map(x => { const [c, k, t] = x.split('|'), q = MP.pipe(c, k); return ten === 'lt-1819-1/23' ? q.nop : q.chuky * (t ? Math.max(...t.split(' ').map(Number)) : 1); });
      assert.deepEqual(r, can, `${ten}: máy tính ${r}, đáp án "${dung}"`); dem++; continue;
    } else if (loai === 'cong') { // đáp án có thể là "kết quả, có/không tràn"
      const r = MP.cong(v[0], v[1], v[2] === '-');
      if (/tràn/.test(dung)) assert.equal(r.tran, !/không tràn/.test(dung), ten);
      const so = /^[01 ]{4,}(?=,| \(|$)/.exec(dung);
      if (so) assert.equal(r.S, so[0].replace(/ /g, ''), ten);
      dem++; continue;
    } else { // mamay, soi: giá trị đúng phải xuất hiện trong bảng
      const chu = ra[0].replace(/<[^>]+>/g, ' ');
      assert.ok(chu.includes(String(dung).trim()) || chu.includes(MP.hex(can[0])), `${ten}: không thấy "${dung}"`); dem++; continue; // đáp án 11 = 0x0000000B
    }
    for (const x of can) assert.ok(co.includes(x), `${ten}: đáp án "${dung}", mô phỏng ra ${co}`);
    dem++;
  }
  assert.ok(dem >= 70, `chỉ kiểm được ${dem} câu`);
});

test('đổi lệnh ra mã máy rồi giải mã ngược lại ra cùng lệnh', () => {
  const mau = { 'add $t0, $s1, $s2': 0x02324020, 'and $t3, $s0, $s2': 0x02125824, 'sll $t1, $t5, 7': 0x000D49C0, 'lw $t0, 1200($t1)': 0x8D2804B0, 'sw $t0, 1200($t1)': 0xAD2804B0, 'beq $s2, $t0, 127': 0x1248007F, 'jr $ra': 0x03E00008 };
  for (const [l, w] of Object.entries(mau)) { assert.equal(MP.docLenh(l), w, l); assert.equal(MP.giaiMa(w).text, l); }
  for (const xau of ['lw $t0, $t1($s6)', 'add $t0, $s1', 'addi $t0, $t1, 99999', 'abc', '', 'add $t0, $s9, $t1']) assert.throws(() => MP.docLenh(xau), undefined, xau);
});

test('chỉ ALU-ALU forwarding: lw và khoảng cách 2 lệnh vẫn phải chờ', () => {
  const ck = (c, k) => MP.pipe(c, k).chuky;
  assert.equal(ck('add $s0, $t0, $t1; sub $t2, $s0, $t3', 'alu'), 6);
  assert.equal(ck('lw $s0, 20($t1); sub $t2, $s0, $t3', 'alu'), 8);
  assert.equal(ck('add $s0, $t0, $t1; or $t4, $t5, $t6; sub $t2, $s0, $t3', 'alu'), 8);
});

test('mọi mô phỏng nhúng trong trang Học đều chạy được, kể cả ví dụ mẫu', () => {
  const ds = [...hoc.matchAll(/data-mp="(\w+)"(?: data-v="([^"]*)")?/g)];
  assert.ok(ds.length >= 7);
  for (const [, loai, v = ''] of ds) assert.ok(MP.UI[loai].xem(v.replace(/&quot;/g, '"').split('|')), loai);
  for (const [loai, U] of Object.entries(MP.UI)) for (const [t, v] of U.mau || []) assert.ok(U.xem(v.split('|')), `${loai}: ${t}`);
});

test('mục lục trang Học trỏ tới mục có thật, id không trùng', () => {
  const id = [...hoc.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(id).size, id.length, 'trùng id');
  for (const [, h] of hoc.matchAll(/href="#([^"]+)"/g)) assert.ok(id.includes(h), `#${h} không có trong trang`);
});

test('mỗi câu đề lý thuyết được phân loại đúng 1 mục có trong trang Học', () => {
  for (const e of EXAMS.filter(e => e.nhanh === 'lt')) {
    assert.equal(PHAN_LOAI[e.id].length, e.parts.filter(p => p.kind !== 'tuluan').length, `${e.id}: số mã phân loại khác số câu`);
    for (const p of e.parts) assert.ok(p.hoc && hoc.includes(`id="${p.hoc[2]}"`), `${e.id}/${p.id}`);
  }
});

test('bảng thống kê trong trang Học khớp với dữ liệu đề', () => {
  assert.match(execFileSync(process.execPath, ['tools/thong-ke.mjs', '--kiem'], { cwd: goc, encoding: 'utf8' }), /OK/);
});
