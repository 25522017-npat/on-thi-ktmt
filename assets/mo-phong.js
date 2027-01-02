/* Mô phỏng tương tác cho trang Học và hình minh họa trong lời giải đề.
   Chỗ đặt: <div class="mp" data-mp="nhan|chia|cong|mamay|soi|duong|pipe|dieukhien" data-v="..."></div>, app.js gọi MP.ve(khung) sau mỗi lần vẽ trang.
   Có data-tinh thì chỉ hiện kết quả (dùng trong lời giải), không có ô nhập. Định dạng data-v ghi ở từng mục trong UI bên dưới.
   Phần tính toán tách khỏi giao diện để tests/hoc.test.mjs đối chiếu với đáp án đề thật. */
(function (root) {
  'use strict';

  /* ======================= số ======================= */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bit = (x, n) => x.toString(2).padStart(n, '0');
  const nhom = (s, k) => s.replace(new RegExp(`\\B(?=(.{${k}})+$)`, 'g'), ' '); // cách ra từng nhóm k bit tính từ phải
  const hex = (x, w = 8) => '0x' + (x >>> 0).toString(16).toUpperCase().padStart(w, '0');
  const coDau = (x, n) => x >= 2 ** (n - 1) ? x - 2 ** n : x; // đọc n bit theo bù 2
  const am = x => String(x).replace('-', '−');
  function so(s) { // "22", "0x16", "0b10110", "-8"
    const t = String(s).trim().toLowerCase().replace(/[\s_]/g, ''), am = t[0] === '-', v = am ? t.slice(1) : t;
    if (!/^(0x[0-9a-f]+|0b[01]+|\d+)$/.test(v)) throw new Error(`Không đọc được số "${s}". Ghi 22, 0x16 hoặc 0b10110.`);
    return am ? -Number(v) : Number(v);
  }

  /* ======================= phép nhân, chia phiên bản 1 (số không dấu n bit, thanh ghi 2n bit) ======================= */
  function kiem(n, a, b) {
    if (!(Number.isInteger(n) && n >= 2 && n <= 16)) throw new Error('Số bit n phải từ 2 đến 16.');
    for (const x of [a, b]) if (!(x >= 0 && x < 2 ** n)) throw new Error(`Số không dấu ${n} bit chỉ từ 0 đến ${2 ** n - 1}.`);
  }
  function nhan(a, b, n) {
    kiem(n, a, b);
    const r = [{ k: 0, md: a, mr: b, p: 0 }];
    for (let k = 1, md = a, mr = b, p = 0; k <= n; k++) {
      const b0 = mr & 1, cong = b0 ? md : 0, cu = p;
      p += cong; md *= 2; mr >>= 1;
      r.push({ k, b0, cu, cong, md, mr, p });
    }
    return r;
  }
  function chia(a, b, n) {
    kiem(n, a, b);
    if (!b) throw new Error('Số chia phải khác 0.');
    const r = [{ k: 0, d: b * 2 ** n, q: 0, r: a }];
    for (let k = 1, d = b * 2 ** n, q = 0, R = a; k <= n + 1; k++) {
      const cu = R, tru = d, ok = R >= d;
      if (ok) R -= d;
      q = (q * 2 + (ok ? 1 : 0)) % 2 ** n; d = Math.floor(d / 2);
      r.push({ k, cu, tru, ok, d, q, r: R });
    }
    return r;
  }

  /* ======================= cộng / trừ bù 2 n bit ======================= */
  function cong(A, B, tru) {
    A = A.replace(/\s/g, ''); B = B.replace(/\s/g, '');
    if (!/^[01]{2,32}$/.test(A) || !/^[01]{2,32}$/.test(B)) throw new Error('Ghi hai số nhị phân, từ 2 đến 32 bit.');
    if (A.length !== B.length) throw new Error(`Hai số phải cùng số bit (đang là ${A.length} và ${B.length}).`);
    const n = A.length, B2 = tru ? [...B].map(c => 1 - c).join('') : B, c = [tru ? 1 : 0], s = [];
    for (let i = 0; i < n; i++) { const t = +A[n - 1 - i] + +B2[n - 1 - i] + c[i]; s.unshift(t & 1); c.push(t >> 1); }
    const S = s.join(''), v = x => coDau(parseInt(x, 2), n);
    return { n, A, B, B2, S, c, tran: c[n - 1] !== c[n], a: v(A), b: v(B), s: v(S) };
  }

  /* ======================= lệnh MIPS <-> mã máy ======================= */
  const TG = ('$zero $at $v0 $v1 $a0 $a1 $a2 $a3 $t0 $t1 $t2 $t3 $t4 $t5 $t6 $t7 $s0 $s1 $s2 $s3 $s4 $s5 $s6 $s7 $t8 $t9 $k0 $k1 $gp $sp $fp $ra').split(' ');
  const R3 = { add: 0x20, addu: 0x21, sub: 0x22, subu: 0x23, and: 0x24, or: 0x25, xor: 0x26, nor: 0x27, slt: 0x2A, sltu: 0x2B };
  const DICH = { sll: 0, srl: 2, sra: 3 }, HL = { mult: 0x18, multu: 0x19, div: 0x1A, divu: 0x1B }, MF = { mfhi: 0x10, mflo: 0x12 };
  const I3 = { addi: 8, addiu: 9, slti: 0xA, sltiu: 0xB, andi: 0xC, ori: 0xD, xori: 0xE };
  const NHO = { lb: 0x20, lh: 0x21, lw: 0x23, lbu: 0x24, lhu: 0x25, sb: 0x28, sh: 0x29, sw: 0x2B };
  const RE = { beq: 4, bne: 5 }, J = { j: 2, jal: 3 };
  const KHONG_DAU = new Set(['andi', 'ori', 'xori']); // hằng mở rộng bằng 0
  const ten = (o, v) => Object.keys(o).find(k => o[k] === v);
  function thanhGhi(s) {
    const t = s.toLowerCase(), i = t === '$0' ? 0 : TG.indexOf(t), m = /^\$(\d+)$/.exec(t);
    if (i >= 0) return i;
    if (m && +m[1] < 32) return +m[1];
    throw new Error(`Không có thanh ghi "${s}".`);
  }
  // tách 1 dòng lệnh thành { op, a: [toán hạng], rs, rt, rd, sh, imm, adr }; nhãn để nguyên ở imm/adr
  function tach(dong) {
    const s = dong.replace(/#.*/, '').replace(/^\s*\w+\s*:\s*/, '').trim(), m = /^(\w+)\s*(.*)$/.exec(s);
    if (!m) throw new Error('Chưa có lệnh.');
    const op = m[1].toLowerCase(), a = m[2] ? m[2].split(/[\s,]+/).filter(Boolean) : [], L = { op, text: s };
    const can = (n, mau) => { if (a.length !== n) throw new Error(`Lệnh ${op} viết theo mẫu: ${mau}`); };
    const so2 = x => /^[-\d]/.test(x) ? so(x) : x; // số hoặc nhãn
    if (op === 'nop') return Object.assign(L, { f: 'R', rs: 0, rt: 0, rd: 0, sh: 0, fn: 0 });
    if (op in R3) { can(3, `${op} rd, rs, rt`); return Object.assign(L, { f: 'R', rd: thanhGhi(a[0]), rs: thanhGhi(a[1]), rt: thanhGhi(a[2]), sh: 0, fn: R3[op] }); }
    if (op in DICH) { can(3, `${op} rd, rt, số bit`); return Object.assign(L, { f: 'R', rd: thanhGhi(a[0]), rt: thanhGhi(a[1]), rs: 0, sh: so(a[2]) & 31, fn: DICH[op] }); }
    if (op in HL) { can(2, `${op} rs, rt`); return Object.assign(L, { f: 'R', rs: thanhGhi(a[0]), rt: thanhGhi(a[1]), rd: 0, sh: 0, fn: HL[op] }); }
    if (op in MF) { can(1, `${op} rd`); return Object.assign(L, { f: 'R', rs: 0, rt: 0, rd: thanhGhi(a[0]), sh: 0, fn: MF[op] }); }
    if (op === 'jr') { can(1, 'jr rs'); return Object.assign(L, { f: 'R', rs: thanhGhi(a[0]), rt: 0, rd: 0, sh: 0, fn: 8 }); }
    if (op in I3) { can(3, `${op} rt, rs, hằng`); return Object.assign(L, { f: 'I', ma: I3[op], rt: thanhGhi(a[0]), rs: thanhGhi(a[1]), imm: so(a[2]) }); }
    if (op === 'lui') { can(2, 'lui rt, hằng'); return Object.assign(L, { f: 'I', ma: 0xF, rt: thanhGhi(a[0]), rs: 0, imm: so(a[1]) }); }
    if (op in NHO) {
      const k = /^(-?\w*)\((\$\w+)\)$/.exec(a.slice(1).join(''));
      if (!k) throw new Error(`Lệnh ${op} viết theo mẫu: ${op} rt, độ dời(rs), ví dụ ${op} $t0, 32($s3)`);
      return Object.assign(L, { f: 'I', ma: NHO[op], rt: thanhGhi(a[0]), imm: k[1] ? so(k[1]) : 0, rs: thanhGhi(k[2]) });
    }
    if (op in RE) { can(3, `${op} rs, rt, số lệnh nhảy qua`); return Object.assign(L, { f: 'I', ma: RE[op], rs: thanhGhi(a[0]), rt: thanhGhi(a[1]), imm: so2(a[2]) }); }
    if (op in J) { can(1, `${op} địa chỉ`); return Object.assign(L, { f: 'J', ma: J[op], adr: so2(a[0]) }); }
    throw new Error(`Chưa hỗ trợ lệnh "${op}".`);
  }
  function maHoa(L) { // -> số 32 bit không dấu
    if (L.f === 'R') return ((L.rs << 21 | L.rt << 16 | L.rd << 11 | L.sh << 6 | L.fn) >>> 0);
    const x = L.f === 'J' ? L.adr : L.imm;
    if (typeof x !== 'number') throw new Error(`"${x}" là nhãn. Để ra mã máy hãy ghi số (${L.f === 'J' ? 'địa chỉ đích, ví dụ 0x00400200' : 'số lệnh tính từ PC + 4 đến nhãn'}).`);
    if (L.f === 'J') return ((L.ma << 26 | (x >>> 2 & 0x3FFFFFF)) >>> 0);
    if (x < -32768 || x > 65535) throw new Error('Hằng 16 bit chỉ từ −32768 đến 32767 (hoặc đến 65535 với hằng không dấu).');
    return ((L.ma << 26 | L.rs << 21 | L.rt << 16 | (x & 0xFFFF)) >>> 0);
  }
  function giaiMa(w) { // số 32 bit -> cùng cấu trúc như tach()
    const ma = w >>> 26, rs = w >>> 21 & 31, rt = w >>> 16 & 31, rd = w >>> 11 & 31, sh = w >>> 6 & 31, fn = w & 63, i16 = w & 0xFFFF;
    const t = i => TG[i];
    if (ma === 0) {
      let op, text;
      if (w === 0) { op = 'nop'; text = 'nop (sll $zero, $zero, 0)'; }
      else if ((op = ten(R3, fn))) text = `${op} ${t(rd)}, ${t(rs)}, ${t(rt)}`;
      else if ((op = ten(DICH, fn))) text = `${op} ${t(rd)}, ${t(rt)}, ${sh}`;
      else if ((op = ten(HL, fn))) text = `${op} ${t(rs)}, ${t(rt)}`;
      else if ((op = ten(MF, fn))) text = `${op} ${t(rd)}`;
      else if (fn === 8) { op = 'jr'; text = `jr ${t(rs)}`; }
      else throw new Error(`Chưa hỗ trợ funct = 0x${fn.toString(16).toUpperCase()}.`);
      return { f: 'R', op, text, rs, rt, rd, sh, fn };
    }
    const j = ten(J, ma);
    if (j) return { f: 'J', op: j, ma, adr: (w & 0x3FFFFFF) * 4, text: `${j} ${hex((w & 0x3FFFFFF) * 4)} (ghép thêm 4 bit cao của PC + 4)` };
    const op = ten(I3, ma) || ten(NHO, ma) || ten(RE, ma) || (ma === 0xF && 'lui');
    if (!op) throw new Error(`Chưa hỗ trợ opcode = 0x${ma.toString(16).toUpperCase()}.`);
    const imm = KHONG_DAU.has(op) || op === 'lui' ? i16 : coDau(i16, 16);
    const text = op === 'lui' ? `lui ${t(rt)}, ${imm}` : op in NHO ? `${op} ${t(rt)}, ${imm}(${t(rs)})` : op in RE ? `${op} ${t(rs)}, ${t(rt)}, ${imm}` : `${op} ${t(rt)}, ${t(rs)}, ${imm}`;
    return { f: 'I', op, ma, rs, rt, imm, text };
  }
  const docLenh = s => /^\s*(0x)?[0-9a-f]{8}\s*$/i.test(s) ? parseInt(s, 16) >>> 0 : maHoa(tach(s)); // "0x02324020" hoặc "add $t0, $s1, $s2"

  /* ======================= giá trị các ngõ trên datapath đơn chu kỳ ======================= */
  const TIN = { // RegDst ALUSrc MemtoReg RegWrite MemRead MemWrite Branch ALUOp
    R: ['1', '0', '0', '1', '0', '0', '0', '10'], lw: ['0', '1', '1', '1', '1', '0', '0', '00'],
    sw: ['X', '1', 'X', '0', '0', '1', '0', '00'], beq: ['X', '0', 'X', '0', '0', '0', '1', '01'], addi: ['0', '1', '0', '1', '0', '0', '0', '00'],
  };
  const TEN_TIN = ['RegDst', 'ALUSrc', 'MemtoReg', 'RegWrite', 'MemRead', 'MemWrite', 'Branch', 'ALUOp'];
  const ALU = { // phép toán -> [ALU control, hàm, dấu]
    add: ['0010', (a, b) => a + b, '+'], sub: ['0110', (a, b) => a - b, '−'], and: ['0000', (a, b) => a & b, 'AND'], or: ['0001', (a, b) => a | b, 'OR'],
    slt: ['0111', (a, b) => (a | 0) < (b | 0) ? 1 : 0, '<'],
  };
  function soi(w, v) { // v: { pc, rs, rt, mem } (mem: dữ liệu đọc từ bộ nhớ nếu là lw)
    const L = giaiMa(w), nhomLenh = L.f === 'R' ? 'R' : L.op;
    if (!(nhomLenh in TIN) || (L.f === 'R' && !(L.op in ALU))) throw new Error(`Hình 1 chưa chạy được lệnh ${L.op}: chỉ có add, sub, and, or, slt, lw, sw, beq (và addi đi cùng đường).`);
    const tin = TIN[nhomLenh], ext = coDau(w & 0xFFFF, 16), b2 = tin[1] === '1' ? ext : v.rt;
    const phep = nhomLenh === 'R' ? L.op : nhomLenh === 'beq' ? 'sub' : 'add', alu = ALU[phep][1](v.rs, b2) >>> 0, zero = alu === 0 ? 1 : 0;
    const pc4 = (v.pc + 4) >>> 0, dich = (pc4 + ext * 4) >>> 0;
    return { L, tin, ext: ext >>> 0, b2: b2 >>> 0, phep, aluctl: ALU[phep][0], alu, zero, pc4, dich, pcMoi: nhomLenh === 'beq' && zero ? dich : pc4, ghi: tin[3] === '1' ? (nhomLenh === 'R' ? L.rd : L.rt) : null };
  }

  /* ======================= critical path ======================= */
  const KHOI = [['im', 'I-Mem'], ['add', 'Add'], ['mux', 'Mux'], ['alu', 'ALU'], ['regs', 'Regs'], ['dm', 'D-Mem']];
  const DUONG = { R: 'im mux regs mux alu mux regs', lw: 'im mux regs alu dm mux regs', sw: 'im regs alu dm', beq: 'im regs mux alu mux' };
  const DUONG_MUX = 'im mux regs mux alu dm mux regs'; // lw khi đề cộng mọi Mux (HK1 18–19, HK1 19–20)
  const tong = (d, t) => d.split(' ').reduce((s, k) => s + t[k], 0);

  /* ======================= pipeline 5 tầng ======================= */
  function docGhi(L) { // thanh ghi lệnh đọc và ghi
    const { op, rs, rt, rd } = L;
    if (op === 'nop' || op in J) return { doc: [], ghi: op === 'jal' ? 31 : 0 };
    if (op in R3) return { doc: [rs, rt], ghi: rd };
    if (op in DICH) return { doc: [rt], ghi: rd };
    if (op in HL || op in RE) return { doc: [rs, rt], ghi: 0 };
    if (op in MF) return { doc: [], ghi: rd };
    if (op === 'jr') return { doc: [rs], ghi: 0 };
    if (op === 'lui') return { doc: [], ghi: rt };
    if (op in NHO) return op[0] === 's' ? { doc: [rs, rt], ghi: 0 } : { doc: [rs], ghi: rt };
    return { doc: [rs], ghi: rt };
  }
  // kieu: 'khong' | 'alu' (chỉ ALU-ALU) | 'full'. id = chu kỳ ID của từng lệnh, IF = id − 1, WB = id + 3. Không xét xung đột điều khiển.
  // Thanh ghi ghi ở nửa đầu, đọc ở nửa sau chu kỳ nên ID được phép trùng chu kỳ với WB của lệnh ghi.
  function pipe(code, kieu) {
    const ds = code.split(/\n|;/).map(s => s.trim()).filter(s => s.replace(/#.*/, '').replace(/^\w+:\s*$/, '')).map(tach);
    if (!ds.length) throw new Error('Nhập ít nhất 1 lệnh, mỗi lệnh 1 dòng.');
    if (ds.length > 20) throw new Error('Tối đa 20 lệnh.');
    // lệnh được vào ID ở chu kỳ t không, khi cần kết quả của lệnh có ID ở chu kỳ d
    const duoc = (t, { d, load }) => t >= d + 3 || (kieu === 'full' ? t >= d + (load ? 2 : 1) : kieu === 'alu' && !load && t === d + 1);
    const id = [], hang = [];
    let nop = 0;
    ds.forEach((L, i) => {
      const som = i ? id[i - 1] + 1 : 2, can = [];
      for (const r of new Set(docGhi(L).doc)) {
        let p = i - 1;
        while (p >= 0 && docGhi(ds[p]).ghi !== r) p--;
        if (r && p >= 0) can.push({ r, p, d: id[p], load: ds[p].op in NHO });
      }
      let t = som;
      while (!can.every(x => duoc(t, x))) t++;
      const them = t - som, vi = them ? can.find(x => !duoc(t - 1, x)) : can.find(x => som < x.d + 3) || can[0];
      for (let k = 0; k < them; k++) hang.push({ nop: true, text: 'nop', bd: som - 1 + k });
      nop += them; id.push(t);
      const ly = vi ? `cần ${TG[vi.r]} do lệnh ${vi.p + 1} (${ds[vi.p].op}) ghi → ` + (them ? `chèn <b>${them} nop</b>, ${kieu === 'full' ? 'vì lw chỉ có dữ liệu sau MEM (load-use)' : 'đợi lệnh đó tới WB'}` : som < vi.d + 3 ? 'lấy qua forwarding, 0 nop' : 'đã cách đủ xa, 0 nop') : '';
      hang.push({ text: L.text, bd: t - 1, so: i + 1, ly });
    });
    return { hang, nop, n: ds.length, chuky: id[id.length - 1] + 3 };
  }

  /* ======================= giao diện ======================= */
  const o = (nhan, name, v, rong = 7) => `<label>${nhan} <input type="text" name="${name}" value="${esc(v)}" size="${rong}" autocomplete="off" spellcheck="false"></label>`;
  const bang = (dau, hang, cls = '') => `<div class="tbl-scroll"><table class="ref mp-b ${cls}"><tr>${dau.map(h => `<th>${h}</th>`).join('')}</tr>${hang.join('')}</table></div>`;
  const gia = (x, n) => `<code>${nhom(bit(x, n), n % 3 ? 4 : 3)}</code><small>${x} = 0x${x.toString(16).toUpperCase()}</small>`;
  const chipMau = ds => `<div class="fig-ctl"><span>Ví dụ có sẵn:</span>${ds.map(([t, v]) => `<button type="button" class="chip" data-mau="${esc(v)}">${t}</button>`).join('')}</div>`;

  // Mỗi mục: o(v) = HTML ô nhập (v = data-v tách theo "|"), lay(form) = đọc ô nhập thành mảng như v, xem(v) = HTML kết quả.
  const UI = {
    // data-v = "số bị nhân|số nhân|n|vòng cần tô"
    nhan: {
      buoc: true, ten: ['a', 'b', 'n'],
      o: v => o('Số bị nhân', 'a', v[0]) + o('Số nhân', 'b', v[1]) + o('Số bit n', 'n', v[2], 3),
      mau: [['25–26 câu 1', '0x16|0x2B|6'], ['24–25 câu 1', '54|43|6'], ['23–24 câu 24', '55|13|8'], ['Slide tr. 16', '0b1000|0b1001|4']],
      xem(v) {
        const n = so(v[2]), ds = nhan(so(v[0]), so(v[1]), n), to = +v[3] || -1;
        return bang(['Vòng', 'Việc làm', 'Multiplicand<br>(dịch trái)', 'Multiplier<br>(dịch phải)', 'Product'], ds.map(r =>
          `<tr data-k="${r.k}"${r.k === to ? ' class="to"' : ''}><td><b>${r.k}</b></td><td>${r.k ? `Bit cuối = <b>${r.b0}</b> → ${r.b0 ? `cộng: ${r.cu} + ${r.cong} = ${r.p}` : 'không cộng'}; rồi dịch` : 'Khởi tạo'}</td><td>${gia(r.md, 2 * n)}</td><td>${gia(r.mr, n)}</td><td>${gia(r.p, 2 * n)}</td></tr>`)) +
          `<p class="mp-kq">Sau ${n} vòng: Product = ${so(v[0])} × ${so(v[1])} = <b>${ds[n].p}</b>.</p>`;
      },
    },
    // data-v = "số bị chia|số chia|n|vòng cần tô"
    chia: {
      buoc: true, ten: ['a', 'b', 'n'],
      o: v => o('Số bị chia', 'a', v[0]) + o('Số chia', 'b', v[1]) + o('Số bit n', 'n', v[2], 3),
      mau: [['25–26 câu 3', '43|12|6'], ['24–25 câu 3', '53|11|6'], ['22–23 câu 3', '7|3|3'], ['Slide tr. 26', '40|19|6']],
      xem(v) {
        const n = so(v[2]), ds = chia(so(v[0]), so(v[1]), n), to = v[3] === undefined ? -1 : +v[3], c = ds[n + 1];
        return bang(['Vòng', 'Việc làm', 'Divisor<br>(dịch phải)', 'Quotient<br>(dịch trái)', 'Remainder'], ds.map(r =>
          `<tr data-k="${r.k}"${r.k === to ? ' class="to"' : ''}><td><b>${r.k}</b></td><td>${r.k ? (r.ok ? `${r.cu} − ${r.tru} = ${r.r} ≥ 0 → giữ, đưa bit <b>1</b> vào thương` : `${r.cu} − ${r.tru} &lt; 0 → cộng trả lại, đưa bit <b>0</b> vào thương`) + '; rồi dịch số chia' : 'Khởi tạo: số chia ở nửa cao'}</td><td>${gia(r.d, 2 * n)}</td><td>${gia(r.q, n)}</td><td>${gia(r.r, 2 * n)}</td></tr>`)) +
          `<p class="mp-kq">Sau ${n + 1} vòng: ${so(v[0])} : ${so(v[1])} = <b>${c.q}</b> dư <b>${c.r}</b>.</p>`;
      },
    },
    // data-v = "A|B|+ hoặc -" (nhị phân, cùng số bit)
    cong: {
      ten: ['a', 'b', 'p'],
      o: v => o('A', 'a', v[0], 12) + `<label>Phép <select name="p"><option${v[2] === '-' ? '' : ' selected'}>+</option><option${v[2] === '-' ? ' selected' : ''}>-</option></select></label>` + o('B', 'b', v[1], 12),
      mau: [['25–26 câu 20', '11010011|11101000|+'], ['22–23 câu 1', '10011|11101|+'], ['8 + 9 (slide tr. 7)', '01000|01001|+'], ['6 − 3 (slide tr. 6)', '00110|00011|-']],
      xem(v) {
        const r = cong(v[0], v[1], v[2] === '-'), n = r.n, td = s => [...s].map(c => `<td>${c}</td>`).join('');
        const nho = [...r.c].reverse();
        return `<div class="tbl-scroll"><table class="mp-cot"><tr class="nho"><th>Nhớ</th>${nho.map((c, i) => `<td${i < 2 ? ' class="kep"' : ''}>${c}<small>c${n - i}</small></td>`).join('')}</tr>` +
          `<tr><th>A</th><td></td>${td(r.A)}</tr><tr><th>${v[2] === '-' ? 'Bù 1 (B)' : 'B'}</th><td></td>${td(r.B2)}</tr><tr class="tong"><th>Tổng</th><td></td>${td(r.S)}</tr></table></div>` +
          `<p class="mp-kq">${v[2] === '-' ? 'A − B = A + bù 1 (B) + 1, số 1 nằm ở c<sub>0</sub>. ' : ''}c<sub>${n - 1}</sub> XOR c<sub>${n}</sub> = ${r.c[n - 1]} XOR ${r.c[n]} = ${r.tran ? 1 : 0} → <b class="${r.tran ? 'sai' : 'dung'}">${r.tran ? 'tràn số (overflow)' : 'không tràn'}</b>. ` +
          `Đọc theo bù 2: ${am(r.a)} ${v[2] === '-' ? '−' : '+'} ${r.b < 0 ? `(${am(r.b)})` : r.b} = ${am(v[2] === '-' ? r.a - r.b : r.a + r.b)}${r.tran ? `, nằm ngoài ${am(-(2 ** (n - 1)))} … ${2 ** (n - 1) - 1} nên ${n} bit chỉ ghi được ${am(r.s)} (sai)` : ''}.</p>`;
      },
    },
    // data-v = "lệnh hoặc mã máy hex"
    mamay: {
      ten: ['l'],
      o: v => `<label class="dai">Lệnh hoặc mã máy <input type="text" name="l" value="${esc(v[0])}" autocomplete="off" spellcheck="false"></label>`,
      mau: [['25–26 câu 10', 'slt $s3, $t6, $t7'], ['24–25 câu 17', 'slti $t7, $s5, 321'], ['22–23 câu 27', 'sw $t4, 16($s2)'], ['25–26 câu 15', '0x014B8025'], ['23–24 câu 17', '0x1109FFFF']],
      xem(v) {
        const w = docLenh(v[0]), L = giaiMa(w), f = (t, khoang, n, x, y) => ({ t, khoang, n, x, y });
        const r = (i, vai) => `${TG[i]} (số ${i})${vai ? ', ' + vai : ''}`;
        const op = f('op', '31–26', 6, w >>> 26, L.f === 'R' ? 'lệnh R, xem funct' : `${L.op} (0x${(w >>> 26).toString(16).toUpperCase()})`);
        const ds = L.f === 'R' ? [op, f('rs', '25–21', 5, L.rs, L.op in DICH ? 'không dùng' : r(L.rs, L.op in R3 ? 'nguồn 1' : '')), f('rt', '20–16', 5, L.rt, r(L.rt, L.op in R3 ? 'nguồn 2' : '')), f('rd', '15–11', 5, L.rd, r(L.rd, 'đích')), f('shamt', '10–6', 5, L.sh, L.op in DICH ? `dịch ${L.sh} bit` : 'không dùng'), f('funct', '5–0', 6, L.fn, `${L.op} (0x${L.fn.toString(16).toUpperCase()})`)]
          : L.f === 'J' ? [op, f('address', '25–0', 26, w & 0x3FFFFFF, `địa chỉ đích : 4 → ${hex(L.adr)}`)]
            : [op, f('rs', '25–21', 5, L.rs, r(L.rs, L.op in NHO ? 'thanh ghi nền' : L.op in RE ? 'so sánh' : 'nguồn')), f('rt', '20–16', 5, L.rt, r(L.rt, L.op[0] === 's' && L.op in NHO ? 'dữ liệu cần cất' : L.op in RE ? 'so sánh' : 'đích')),
              f('immediate', '15–0', 16, w & 0xFFFF, `${hex(w & 0xFFFF, 4)} = ${L.imm}` + (KHONG_DAU.has(L.op) ? ` → mở rộng bằng 0: ${hex(w & 0xFFFF)}` : L.op === 'lui' ? '' : ` → sign-extend: ${hex(coDau(w & 0xFFFF, 16))}`))];
        const b = bit(w, 32);
        return `<div class="mp-tr">${ds.map((x, i) => `<div class="tr${i}" style="flex:${x.n} 1 0"><b>${x.t}</b><small>bit ${x.khoang}</small><code>${nhom(bit(x.x, x.n), 4)}</code><span>${x.y}</span></div>`).join('')}</div>` +
          `<div class="tbl-scroll"><table class="mp-nib"><tr>${b.match(/.{4}/g).map(c => `<td>${c}</td>`).join('')}</tr><tr>${b.match(/.{4}/g).map(c => `<th>${parseInt(c, 2).toString(16).toUpperCase()}</th>`).join('')}</tr></table></div>` +
          `<p class="mp-kq"><code>${esc(L.text)}</code> ↔ <b>${hex(w)}</b> (${L.f}-format)</p>`;
      },
    },
    // data-v = "lệnh hoặc mã máy|PC|Reg[rs]|Reg[rt]|dữ liệu đọc từ bộ nhớ (lw)"
    soi: {
      ten: ['l', 'pc', 'rs', 'rt', 'm'],
      o: v => `<label class="dai">Lệnh hoặc mã máy <input type="text" name="l" value="${esc(v[0])}" autocomplete="off" spellcheck="false"></label>` + o('PC', 'pc', v[1], 11) + o('Giá trị thanh ghi rs', 'rs', v[2], 11) + o('Giá trị thanh ghi rt', 'rt', v[3], 11) + o('Ô nhớ đọc được (lw)', 'm', v[4] || '0', 11),
      mau: [['25–26 câu 15 (or)', '0x014B8025|0x00400000|0x20252026|0x20242025|0'], ['24–25 câu 11 (lw)', '0x8E08003D|0x00400000|0x1001002E|0|0x00000007'], ['23–24 câu 15 (sw)', '0xAE880044|0x00400000|0x10010004|0x00000009|0'], ['Slide tr. 44 (beq)', '0x1248007F|0x00400000|0x2021|0x08|0']],
      xem(v) {
        const w = docLenh(v[0]), g = [1, 2, 3, 4].map(i => (v[i] || '').trim() ? so(v[i]) >>> 0 : null), hx = x => x === null ? 'đề không cho' : hex(x);
        const r = soi(w, { pc: g[0] || 0, rs: g[1] || 0, rt: g[2] || 0 }), L = r.L, lw = L.op === 'lw', sw = L.op === 'sw', R = L.f === 'R', beq = L.op === 'beq';
        if (g[1] === null || ((R || beq) && g[2] === null)) throw new Error(`Lệnh ${L.op} cần giá trị ${g[1] === null ? 'thanh ghi rs' : 'thanh ghi rt'}.`);
        const H = [], hang = (cd, ngo, gt, vi, mo) => H.push(`<tr${mo ? ' class="mo"' : ''}><td>${cd}</td><td>${ngo}</td><td><code>${gt}</code></td><td>${vi}</td></tr>`);
        if (g[0] !== null) hang('1. Fetch', 'PC → Read address', hex(g[0]), 'địa chỉ của lệnh đang chạy');
        hang(g[0] === null ? '1. Fetch' : '', 'Instruction[31–0]', hex(w), `mã máy của <code>${esc(L.text)}</code>`);
        if (g[0] !== null) hang('', 'Add (PC + 4)', hex(r.pc4), 'địa chỉ lệnh kế tiếp');
        hang('2. Decode', 'Read register 1', L.rs, `bit 25–21 = rs = ${TG[L.rs]}`);
        hang('', 'Read register 2', L.rt, `bit 20–16 = rt = ${TG[L.rt]}`);
        hang('', 'Write register', r.ghi === null ? 'X' : r.ghi, r.ghi === null ? 'không ghi thanh ghi (RegWrite = 0)' : `RegDst = ${r.tin[0]} → ${R ? 'rd, bit 15–11' : 'rt, bit 20–16'} = ${TG[r.ghi]}`, r.ghi === null);
        hang('', 'Read data 1', hex(g[1]), `nội dung ${TG[L.rs]}`);
        hang('', 'Read data 2', hx(g[2]), `nội dung ${TG[L.rt]}`);
        hang('', 'Sign-extend', `${hex(w & 0xFFFF, 4)} → ${hex(r.ext)}`, R ? 'vẫn có giá trị nhưng lệnh R không dùng' : `bit 15 = ${w >>> 15 & 1} nên điền ${w >>> 15 & 1} vào 16 bit cao`, R);
        hang('3. ALU', 'Ngõ vào 1', hex(g[1]), 'luôn là Read data 1');
        hang('', 'Ngõ vào 2', hex(r.b2), `ALUSrc = ${r.tin[1]} → ${r.tin[1] === '1' ? 'Sign-extend' : 'Read data 2'}`);
        hang('', 'ALU control', r.aluctl, `ALUOp = ${r.tin[7]}${R ? `, funct = ${bit(L.fn, 6)}` : ''} → ${{ add: 'cộng', sub: 'trừ' }[r.phep] || r.phep}`);
        hang('', 'ALU result', hex(r.alu), { lw: 'địa chỉ ô nhớ cần đọc', sw: 'địa chỉ ô nhớ cần ghi', beq: 'hiệu rs − rt' }[L.op] || 'kết quả phép tính');
        hang('', 'Zero', r.zero, r.zero ? 'ALU result = 0' : 'ALU result ≠ 0');
        if (g[0] !== null) hang('', 'Add (đích rẽ nhánh)', hex(r.dich), beq ? 'PC + 4 + (sign-extend × 4)' : 'vẫn tính nhưng bị Mux bỏ qua', !beq);
        hang('4. Memory', 'Address', hex(r.alu), lw || sw ? 'lấy từ ALU result' : 'ALU result có tới ngõ này nhưng bộ nhớ không đọc, không ghi', !(lw || sw));
        hang('', 'Write data', hx(g[2]), sw ? 'lấy từ Read data 2' : 'Read data 2 có tới ngõ này nhưng không ghi vì MemWrite = 0', !sw);
        hang('', 'Read data', lw ? hx(g[3]) : 'X', lw ? 'nội dung ô nhớ' : 'MemRead = 0', !lw);
        hang('5. Write', 'Write data của Registers', r.ghi === null ? 'X' : hx(lw ? g[3] : r.alu), r.ghi === null ? 'không ghi' : `MemtoReg = ${r.tin[2]} → ${lw ? 'Read data của Data memory' : 'ALU result'}`, r.ghi === null);
        if (g[0] !== null) hang('', 'PC mới', hex(r.pcMoi), beq ? (r.zero ? 'Branch AND Zero = 1 → nhảy' : 'Zero = 0 → không nhảy, PC + 4') : 'Branch = 0 → PC + 4');
        return bang(TEN_TIN, [`<tr>${r.tin.map(x => `<td><b>${x}</b></td>`).join('')}</tr>`]) + bang(['Công đoạn', 'Ngõ', 'Giá trị', 'Vì sao'], H) +
          (L.op === 'addi' ? '<p class="mp-kq">addi không nằm trong 8 lệnh của Hình 1 nhưng đi cùng đường với lw (trừ Data memory), và đề vẫn hỏi.</p>' : '');
      },
    },
    // data-v = "I-Mem|Add|Mux|ALU|Regs|D-Mem|lệnh cần tô (R, lw, sw, beq, lwmux)"
    duong: {
      ten: KHOI.map(k => k[0]),
      o: v => KHOI.map(([k, t], i) => o(t, k, v[i], 4)).join(''),
      mau: [['25–26 câu 23 (slt)', '260|70|50|150|200|270|R'], ['22–23 câu 17 (chu kỳ)', '500|0|100|180|220|1000|lw'], ['24–25 câu 25 (beq)', '250|80|60|160|210|280|beq'], ['19–20 câu 10 (mọi Mux)', '350|100|40|140|220|300|lwmux']],
      xem(v) {
        const t = {}; KHOI.forEach(([k], i) => { t[k] = so(v[i]); });
        const nh = Object.fromEntries(KHOI), h = (k, tenL, d) => `<tr${v[6] === k ? ' class="to"' : ''}><td><b>${tenL}</b></td><td>${d.split(' ').map(x => `<span class="kh">${nh[x]}<small>${t[x]}</small></span>`).join('<i>→</i>')}</td><td><b>${tong(d, t)}</b></td></tr>`;
        return bang(['Lệnh', 'Đường đi dài nhất', 'Tổng'], [h('R', 'R (add, sub, and, or, slt)', DUONG.R), h('lw', 'lw', DUONG.lw), h('sw', 'sw', DUONG.sw), h('beq', 'beq', DUONG.beq), h('lwmux', 'lw, cộng mọi Mux', DUONG_MUX)], 'mp-dg') +
          `<p class="mp-kq">Chu kỳ xung clock đơn chu kỳ = lệnh dài nhất = lw = <b>${tong(DUONG.lw, t)}</b> (nếu đề cộng mọi Mux: ${tong(DUONG_MUX, t)}).</p>`;
      },
    },
    // data-v = "lệnh 1; lệnh 2; ...|khong, alu hoặc full|IF ID EX MEM WB (bỏ trống nếu chỉ đếm chu kỳ)|đơn vị"
    pipe: {
      ten: ['c', 'k', 't'],
      o: v => `<label class="dai">Đoạn lệnh (mỗi dòng 1 lệnh)<textarea name="c" rows="5" spellcheck="false">${esc(v[0].split(/;\s*/).join('\n'))}</textarea></label>` +
        `<label>Xử lý data hazard <select name="k">${[['khong', 'Không forwarding'], ['alu', 'Chỉ ALU-ALU'], ['full', 'Full forwarding']].map(([k, t]) => `<option value="${k}"${v[1] === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>` + o('Thời gian IF ID EX MEM WB', 't', v[2] || '', 20),
      mau: [['25–26 câu 11', 'sw $t2, 40($t1); sub $t2, $s0, $t1; add $t1, $s1, $t2; lw $t1, 20($s2)|khong|240 230 220 210 275'], ['25–26 câu 24', 'lw $t3, 40($s4); sw $t3, 50($t2); add $t3, $t3, $s0|full|'], ['24–25 câu 10', 'lw $s1, 40($s2); add $s2, $s3, $s3; add $s1, $s1, $s2; sw $s1, 20($s2)|khong|230 210 260 240 315'], ['21–22 câu 24', 'and $s3, $t0, $t7; lw $s1, 32($s3); sub $s1, $s1, $s3; add $s2, $s1, $s3|khong|140 100 80 110 90']],
      xem(v) {
        const r = pipe(v[0], v[1]), tg = (v[2] || '').trim() ? v[2].trim().split(/[\s,]+/).map(so) : null;
        if (tg && tg.length !== 5) throw new Error('Ghi đủ 5 số thời gian: IF ID EX MEM WB (hoặc để trống).');
        const T = tg && Math.max(...tg), tang = r.n + r.nop;
        return luoi(r.hang, r.chuky) + `<ol class="mp-ly">${r.hang.filter(h => !h.nop).map(h => `<li><code>${esc(h.text)}</code>${h.ly ? ': ' + h.ly : ': không phải chờ'}</li>`).join('')}</ol>` +
          `<p class="mp-kq">${r.n} lệnh + ${r.nop} nop = ${tang} dòng → 5 + (${tang} − 1) = <b>${r.chuky} chu kỳ</b>.` + (T ? ` Chu kỳ = công đoạn dài nhất = ${T} → ${r.chuky} × ${T} = <b>${r.chuky * T}</b> (cùng đơn vị với đề).` : '') + '</p>';
      },
    },
    // xung đột cấu trúc và điều khiển: chọn tình huống (data-v = khóa)
    dieukhien: {
      chon: [['caoTruoc', 'Cấu trúc: bị xung đột'], ['caoSau', 'Cấu trúc: đã dời'], ['cho', 'Điều khiển: chờ'], ['dung', 'Điều khiển: đoán đúng'], ['sai', 'Điều khiển: đoán sai']],
      xem(v) {
        const lw = i => `lw $${i}, ${i}00($0)`, add = { text: 'add $4, $5, $6', bd: 1 }, beq = { text: 'beq $1, $2, L', bd: 2 };
        const [hang, n, loi] = {
          caoTruoc: [[1, 2, 3].map(i => ({ text: lw(i), bd: i, kep: i === 1 ? [4] : [] })).concat({ text: lw(4), bd: 4, kep: [4] }), 8, 'Lệnh và dữ liệu nằm chung một bộ nhớ: ở chu kỳ 4, lw thứ nhất đang đọc dữ liệu (MEM) thì lw thứ tư cũng đòi nạp lệnh (IF).'],
          caoSau: [[1, 2, 3].map(i => ({ text: lw(i), bd: i })).concat({ text: lw(4), bd: 7 }), 11, 'Dời lw thứ tư tới khi IF không còn trùng MEM của lệnh nào: chu kỳ 4, 5, 6 đều có lệnh đang dùng MEM, nên IF của nó vào chu kỳ 7. Cách khác là tách riêng bộ nhớ lệnh và bộ nhớ dữ liệu như Hình 1.'],
          cho: [[add, beq, { text: 'lệnh đúng (sau beq hoặc L)', bd: 5 }], 9, 'Phương pháp 1: đợi beq qua xong ALU (chu kỳ 4) mới nạp lệnh kế. Luôn mất 2 chu kỳ.'],
          dung: [[add, beq, { text: 'lw $3, 300($0)', bd: 3 }, { text: 'L: sub $4, $5, $6', bd: 4 }], 8, 'Phương pháp 2: luôn đoán "không nhảy", nạp ngay lệnh kế. Nếu $1 ≠ $2 thì đoán đúng, không mất chu kỳ nào.'],
          sai: [[add, beq, { text: 'lw $3, 300($0)', bd: 3, huy: 5 }, { text: 'L: sub $4, $5, $6', bd: 5 }], 9, 'Phương pháp 2 khi $1 = $2: đoán sai, hủy lw đang chạy dở và nạp lại từ nhãn L. Mất 2 chu kỳ.'],
        }[v[0]];
        return luoi(hang, n) + `<p class="mp-kq">${loi}</p>`;
      },
    },
  };
  // lưới chu kỳ: hàng = { text, bd: chu kỳ IF, nop, kep: [chu kỳ bị trùng], huy: chu kỳ bắt đầu bị hủy }
  function luoi(hang, n) {
    const T = ['IF', 'ID', 'EX', 'MEM', 'WB'];
    return `<div class="tbl-scroll"><table class="mp-pl"><tr><th>Lệnh \\ chu kỳ</th>${Array.from({ length: n }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>` +
      hang.map(h => `<tr${h.nop ? ' class="nop"' : ''}><th>${esc(h.text)}</th>${Array.from({ length: n }, (_, i) => {
        const k = i + 1 - h.bd, c = i + 1;
        if (k < 0 || k > 4 || (h.huy && c > h.huy)) return '<td></td>';
        if (h.huy === c) return '<td class="huy">hủy</td>';
        return h.nop ? '<td class="rong">–</td>' : `<td class="s${k}${h.kep && h.kep.includes(c) ? ' kep' : ''}">${T[k]}</td>`;
      }).join('')}</tr>`).join('') + '</table></div>';
  }

  function chay(el, v) { // tính và hiện kết quả; lỗi nhập thì báo tại chỗ
    const kq = el.querySelector('.mp-ra'), U = UI[el.dataset.mp];
    try { kq.innerHTML = U.xem(v); kq.classList.remove('loi'); } catch (e) { kq.innerHTML = `<p class="mp-loi">${esc(e.message)}</p>`; }
    if (U.buoc && !('tinh' in el.dataset)) { kq.querySelectorAll('tr[data-k]').forEach(t => { t.hidden = +t.dataset.k > 0; }); nut(el); }
  }
  function nut(el) { // trạng thái nút "Vòng tiếp theo"
    const con = [...el.querySelectorAll('tr[data-k]')].filter(t => t.hidden), kq = el.querySelector('.mp-kq');
    el.querySelectorAll('[data-di]').forEach(b => { b.disabled = !con.length; });
    if (kq) kq.hidden = con.length > 0;
  }
  function gan(el) {
    const U = UI[el.dataset.mp], v = (el.dataset.v || '').split('|');
    el.dataset.ok = '1';
    if ('tinh' in el.dataset) { el.innerHTML = '<div class="mp-ra"></div>'; chay(el, v); return; }
    if (U.chon) {
      el.innerHTML = `<div class="fig-ctl" role="group" aria-label="Chọn tình huống">${U.chon.map(([k, t]) => `<button type="button" class="chip" data-chon="${k}">${t}</button>`).join('')}</div><div class="mp-ra" aria-live="polite"></div>`;
      const bat = k => { el.querySelectorAll('.chip').forEach(b => { const on = b.dataset.chon === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); chay(el, [k]); };
      el.addEventListener('click', e => { const b = e.target.closest('[data-chon]'); if (b) bat(b.dataset.chon); });
      bat(v[0]);
      return;
    }
    const ve = v => {
      el.innerHTML = chipMau(U.mau) + `<form class="mp-o">${U.o(v)}<button class="btn primary">Tính</button></form>` +
        (U.buoc ? '<div class="mp-di"><button type="button" class="btn" data-di="1">Vòng tiếp theo</button><button type="button" class="btn" data-di="9">Hiện hết</button><span class="muted">Đoán trước kết quả rồi hãy bấm.</span></div>' : '') +
        '<div class="mp-ra" aria-live="polite"></div>';
      chay(el, v);
    };
    el.addEventListener('submit', e => { e.preventDefault(); chay(el, U.ten.map(k => e.target.elements[k].value)); });
    el.addEventListener('click', e => {
      const m = e.target.closest('[data-mau]'), d = e.target.closest('[data-di]');
      if (m) ve(m.dataset.mau.split('|'));
      if (d) { const con = [...el.querySelectorAll('tr[data-k]')].filter(t => t.hidden); (d.dataset.di === '1' ? con.slice(0, 1) : con).forEach(t => { t.hidden = false; }); nut(el); }
    });
    ve(v);
  }
  const MP = { so, nhan, chia, cong, tach, maHoa, giaiMa, docLenh, soi, pipe, tong, DUONG, DUONG_MUX, KHOI, UI, hex, bit,
    ve: (r = document) => r.querySelectorAll('.mp[data-mp]:not([data-ok])').forEach(gan) };
  if (typeof module !== 'undefined' && module.exports) module.exports = MP; else root.MP = MP;
})(typeof window !== 'undefined' ? window : globalThis);
