/* Hình vẽ SVG của web ôn thi KTMT, tự vẽ lại (không cắt ảnh từ đề hay video):
   - datapath đơn chu kỳ 8 lệnh (Hình 1 của các đề), bấm chọn lệnh để tô đường đi của lệnh đó;
   - phần cứng nhân / chia phiên bản 1 (Chương 3);
   - nền mạch điện chuyển động ở đầu trang.
   Chỗ đặt hình: <div class="fig" data-fig="datapath|nhan|chia|bne|ext|jump"></div>. app.js gọi HINH.ve(khung) sau mỗi lần vẽ trang. */
(function () {
  'use strict';
  let seq = 0;
  const ALL = 'R lw sw beq';
  const txt = (x, y, s, cls, a) => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}${a ? ` text-anchor="${a}"` : ''}>${s}</text>`;
  const mid = (x, y, s, cls) => txt(x, y, s, cls, 'middle');
  const end = (x, y, s, cls) => txt(x, y, s, cls, 'end');
  const defs = id => `<defs><marker id="a${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path class="ah" d="M0 0L10 5L0 10z"/></marker>` +
    `<marker id="b${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path class="ah on" d="M0 0L10 5L0 10z"/></marker></defs>`;

  /* ---------------- datapath đơn chu kỳ ---------------- */
  function datapath() {
    const id = ++seq, A = ` marker-end="url(#a${id})"`;
    const w = (d, i, arrow = true) => `<path class="w" data-i="${i}" d="${d}"${arrow ? A : ''}/>`;
    const ctl = (d, x, y, s, a = 'middle') => `<path class="ctl" d="${d}"/>${txt(x, y, s, 'cl', a)}`;
    const u = (i, body) => `<g class="u" data-i="${i}">${body}</g>`;
    const rect = (x, y, wd, h) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="4"/>`;
    const adder = (x, y, wd, h) => `<path d="M${x} ${y}L${x + wd} ${y + .3 * h}V${y + .7 * h}L${x} ${y + h}V${y + .6 * h}L${x + .22 * wd} ${y + .5 * h}L${x} ${y + .4 * h}Z"/>`;
    const mux = (x, y, wd, h, top = '0', bot = '1') => { const c = x + wd / 2, m = y + h / 2;
      return `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${wd / 2}"/>` + mid(c, y + 11, top, 'mx') + mid(c, m - 6, 'M', 'mx') + mid(c, m + 4, 'u', 'mx') + mid(c, m + 14, 'x', 'mx') + mid(c, y + h - 4, bot, 'mx'); };
    const ell = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
    const sig = ['RegDst', 'Branch', 'MemRead', 'MemtoReg', 'ALUOp', 'MemWrite', 'ALUSrc', 'RegWrite'];

    let s = `<svg class="dp" viewBox="0 0 960 560" role="img" aria-labelledby="dp${id}t"><title id="dp${id}t">Datapath đơn chu kỳ cho 8 lệnh MIPS (add, sub, and, or, slt, lw, sw, beq)</title>${defs(id)}`;
    // dây dữ liệu: data-i = các lệnh dùng đoạn dây đó
    s += w('M66 295H110', ALL) + w('M85 295V56H120', ALL) + w('M100 104H120', ALL) + txt(94, 108, '4', '', 'end') +
      w('M170 80H185V24H800V58H820', ALL) + w('M680 24V58H700', 'beq') + w('M840 75H870V10H14V295H30', ALL) +
      w('M230 295H260M260 150V528', ALL, false) + w('M260 150H313', ALL) + w('M260 260H380', ALL) + w('M260 300H300', ALL, false) +
      w('M300 300H380', 'R sw beq') + w('M300 300V340H320', 'lw') + w('M260 370H320', 'R') + w('M338 355H380', 'R lw') +
      w('M260 470H436', 'lw sw beq') + w('M260 528H650V506', 'R') +
      w('M510 281H610', ALL) + w('M510 342H535', 'R sw beq', false) + w('M535 342H560', 'R beq') + w('M535 342V432H718V372H730', 'sw') +
      w('M504 470H545', 'lw sw beq', false) + w('M545 470V376H560', 'lw sw') + w('M545 470H596V112H612', 'beq') +
      w('M580 359H610', ALL) + w('M650 470V366', ALL) + w('M668 112H700', 'beq') + w('M750 85H785V92H820', 'beq') +
      w('M680 302H695V180H780', 'beq') + w('M813 170H830V112', 'beq') +
      w('M680 338H700', 'R lw sw', false) + w('M700 338H730', 'lw sw') + w('M700 338V472H870V362H890', 'R') +
      w('M850 318H890', 'lw') + w('M910 340H935V548H355V395H380', 'R lw');
    // nhãn trường lệnh
    s += [[145, '[31-26]'], [255, '[25-21]'], [295, '[20-16]'], [365, '[15-11]'], [465, '[15-0]'], [523, '[5-0]']].map(([y, t]) => txt(266, y, t, 'fl')).join('') +
      end(428, 464, '16', 'fl') + txt(508, 464, '32', 'fl');
    // khối
    s += u(ALL, rect(30, 250, 36, 90) + mid(48, 299, 'PC', 'b')) +
      u(ALL, adder(120, 40, 50, 80) + mid(146, 84, 'Add', 'sm')) +
      u(ALL, rect(110, 230, 120, 150) + txt(116, 290, 'Read') + txt(116, 302, 'address') + end(224, 290, 'Instruction') + end(224, 302, '[31-0]') +
        mid(170, 356, 'Instruction', 'b') + mid(170, 370, 'memory', 'b')) +
      u(ALL, ell(345, 150, 32, 72) + mid(345, 154, 'Control', 'b')) +
      u('R lw', mux(320, 325, 18, 60)) +
      u(ALL, rect(380, 240, 130, 180) + txt(386, 263, 'Read register 1') + txt(386, 303, 'Read register 2') + txt(386, 358, 'Write register') + txt(386, 398, 'Write data') +
        end(504, 284, 'Read data 1') + end(504, 345, 'Read data 2') + mid(445, 414, 'Registers', 'b')) +
      u('lw sw beq', ell(470, 470, 34, 22) + mid(470, 467, 'Sign-', 'sm') + mid(470, 479, 'extend', 'sm')) +
      u(ALL, mux(560, 324, 20, 70)) +
      u(ALL, adder(610, 255, 70, 130) + txt(628, 323, 'ALU', 'b') + end(676, 306, 'Zero', 'sm') + end(676, 342, 'ALU result', 'sm')) +
      u(ALL, ell(650, 488, 36, 18) + mid(650, 485, 'ALU', 'sm') + mid(650, 497, 'control', 'sm')) +
      u('beq', ell(640, 112, 28, 18) + mid(640, 109, 'Shift', 'sm') + mid(640, 121, 'left 2', 'sm')) +
      u('beq', adder(700, 40, 50, 90) + mid(724, 89, 'Add', 'sm')) +
      u('beq', '<path d="M780 150H793A20 20 0 0 1 793 190H780Z"/>') +
      u(ALL, mux(820, 40, 20, 70)) +
      u('lw sw', rect(730, 250, 120, 170) + txt(736, 341, 'Address') + txt(736, 375, 'Write data') + end(844, 321, 'Read data') +
        mid(790, 400, 'Data', 'b') + mid(790, 413, 'memory', 'b')) +
      u('R lw', mux(890, 300, 20, 80, '1', '0'));
    // tín hiệu điều khiển (nét đứt)
    s += sig.map((t, k) => { const y = 92 + 17 * k, x = 345 + 32 * Math.sqrt(1 - ((y - 150) / 72) ** 2);
      return `<path class="ctl" d="M${x.toFixed(1)} ${y}H382"/>` + txt(385, y + 3.5, t, 'cl'); }).join('') +
      ctl('M329 385V400', 329, 411, 'RegDst') + ctl('M480 224V240', 480, 219, 'RegWrite') + ctl('M570 394V410', 570, 421, 'ALUSrc') +
      ctl('M590 488H614', 587, 492, 'ALUOp', 'end') + ctl('M790 234V250', 790, 229, 'MemWrite') + ctl('M790 420V436', 790, 447, 'MemRead') +
      ctl('M900 284V300', 900, 279, 'MemtoReg') + ctl('M754 160H780', 751, 164, 'Branch', 'end');
    s += '</svg>';
    return `<div class="fig-box"><div class="fig-scroll">${s}</div>` +
      `<div class="fig-ctl" role="group" aria-label="Tô đường đi của lệnh"><span>Tô đường đi:</span>` +
      [['R', 'Lệnh R'], ['lw', 'lw'], ['sw', 'sw'], ['beq', 'beq'], ['', 'Bỏ tô']].map(([k, t]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="false">${t}</button>`).join('') +
      `</div><p class="fig-cap muted">Bấm một lệnh để xem dữ liệu chạy qua những khối nào. Nét đứt màu cam là tín hiệu điều khiển. Trên điện thoại kéo ngang để xem hết hình.</p></div>`;
  }
  const CAP = {
    R: 'Lệnh R (add, sub, and, or, slt): đọc rs, rt; ALU tính theo funct; ghi kết quả vào rd (RegDst = 1, MemtoReg = 0). Đường đi dài nhất theo bài giảng: I-Mem → Mux → Regs → Mux → ALU → Mux → Regs.',
    lw: 'lw: ALU cộng rs + offset (ALUSrc = 1) ra địa chỉ, đọc Data memory rồi ghi vào rt (RegDst = 0, MemtoReg = 1). Đường đi dài nhất: I-Mem → Mux → Regs → ALU → D-Mem → Mux → Regs.',
    sw: 'sw: ALU tính địa chỉ rs + offset; Read data 2 (rt) đi vào Write data của Data memory (MemWrite = 1); không ghi thanh ghi. Đường đi dài nhất: I-Mem → Regs → ALU → D-Mem.',
    beq: 'beq: ALU trừ rs − rt; Zero AND Branch chọn PC = PC + 4 + offset × 4 ở Mux trước PC. Đường đi dài nhất: I-Mem → Regs → Mux → ALU → Mux (Mux chọn PC).',
  };
  function chon(box, k) {
    const svg = box.querySelector('svg.dp'), m = svg.querySelector('marker').id.slice(1);
    svg.classList.toggle('sel', !!k);
    svg.querySelectorAll('[data-i]').forEach(el => {
      const on = !!k && el.dataset.i.split(' ').includes(k);
      el.classList.toggle('on', on);
      if (el.hasAttribute('marker-end')) el.setAttribute('marker-end', `url(#${on ? 'b' : 'a'}${m})`);
    });
    box.querySelectorAll('.chip').forEach(b => { const on = b.dataset.k === k && !!k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    box.querySelector('.fig-cap').textContent = k ? CAP[k] : 'Bấm một lệnh để xem dữ liệu chạy qua những khối nào. Nét đứt màu cam là tín hiệu điều khiển.';
  }

  /* ---------------- phần cứng nhân / chia phiên bản 1 (4 bit, thanh ghi 8 bit) ---------------- */
  function phanCung(chia) {
    const id = ++seq, A = ` marker-end="url(#a${id})"`;
    const w = d => `<path class="w" d="${d}"${A}/>`;
    const ctl = (d, x, y, s) => `<path class="ctl" d="${d}"${A}/>${txt(x, y, s, 'cl')}`;
    const reg = (x, y, wd, a, b) => `<g class="u"><rect x="${x}" y="${y}" width="${wd}" height="44" rx="4"/>${mid(x + wd / 2, y + 19, a, 'b')}${mid(x + wd / 2, y + 34, b, 'sm')}</g>`;
    const [top, side, bot] = chia ? [['Divisor', '8 bit · dịch phải'], ['Quotient', '4 bit · dịch trái'], ['Remainder', '8 bit']]
      : [['Multiplicand', '8 bit · dịch trái'], ['Multiplier', '4 bit · dịch phải'], ['Product', '8 bit']];
    let s = `<svg class="dp hw" viewBox="0 0 540 292" role="img" aria-labelledby="hw${id}t"><title id="hw${id}t">Phần cứng ${chia ? 'chia' : 'nhân'} phiên bản 1</title>${defs(id)}`;
    s += reg(40, 28, 210, ...top) + reg(330, 110, 170, ...side) + reg(40, 214, 210, ...bot) +
      `<g class="u"><rect x="330" y="206" width="170" height="52" rx="4"/>${mid(415, 229, 'Control', 'b')}${mid(415, 245, 'test', 'b')}</g>` +
      `<g class="u"><path d="M80 100H140L150 112L160 100H220L190 160H110Z"/>${mid(150, 140, '8-bit ALU', 'b')}</g>`;
    s += w('M190 72V100') + w('M40 236H22V86H110V100') + w('M150 160V214') +
      (chia ? w('M150 258V278H415V258') + txt(160, 274, 'bit dấu của Remainder', 'fl') : w('M380 154V206') + txt(386, 186, 'Multiplier0', 'fl')) +
      ctl('M500 232H515V50H250', 300, 44, chia ? 'Shift right' : 'Shift left') +
      ctl('M455 206V154', 461, 186, chia ? 'Shift left' : 'Shift right') + ctl('M330 236H250', 268, 230, 'Write');
    return `<div class="fig-box"><div class="fig-scroll">${s}</svg></div><p class="fig-cap muted">Phần cứng ${chia ? 'chia' : 'nhân'} phiên bản 1 cho số 4 bit: ` +
      (chia ? 'mỗi vòng lấy Remainder − Divisor; âm thì cộng trả lại và đưa bit 0 vào Quotient, không âm thì đưa bit 1; rồi dịch Divisor sang phải. Lặp n + 1 = 5 vòng.'
        : 'mỗi vòng, nếu Multiplier0 = 1 thì Product = Product + Multiplicand; rồi dịch Multiplicand sang trái, Multiplier sang phải. Lặp n = 4 vòng.') + '</p></div>';
  }

  /* ---------------- nền mạch điện ở đầu trang ---------------- */
  const TRACES = ['M640 40H520V90H420', 'M640 120H560V60H470V20', 'M640 200H500V150H380', 'M600 240V180H460V120H360', 'M640 80H590V170H540', 'M520 0V30H440V70H340', 'M640 160H610V215H430'];
  function nenMach() {
    const ends = TRACES.map(d => { // nút tròn ở điểm cuối mỗi đường
      let [, x, y] = d.match(/M(\d+) (\d+)/);
      d.replace(/([HV])(\d+)/g, (_, c, v) => { if (c === 'H') x = v; else y = v; });
      return `<circle cx="${x}" cy="${y}" r="4"/>`; }).join('');
    return `<svg class="circuit" viewBox="0 0 640 240" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" focusable="false">` +
      TRACES.map(d => `<path class="tr" d="${d}"/>`).join('') + TRACES.map((d, k) => `<path class="pulse" d="${d}" style="animation-delay:${(k * 0.9).toFixed(1)}s"/>`).join('') +
      `<g class="nodes">${ends}</g></svg>`;
  }

  /* các khối phải thêm vào Hình 1 để chạy lệnh mới (câu tự luận): khối mới tô màu (class on) */
  function themLenh(k) {
    const id = ++seq, A = ` marker-end="url(#a${id})"`;
    const w = (d, mui = true) => `<path class="w" d="${d}"${mui ? A : ''}/>`;
    const ctl = (d, x, y, s) => `<path class="ctl" d="${d}"${A}/>${txt(x, y, s, 'cl')}`;
    const khoi = (x, y, wd, h, t, moi, t2) => `<g class="u${moi ? ' on' : ''}"><rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="4"/>${mid(x + wd / 2, y + h / 2 + (t2 ? -3 : 4), t, 'b')}${t2 ? mid(x + wd / 2, y + h / 2 + 12, t2, 'sm') : ''}</g>`;
    const mux = (x, y, h, tren, duoi, moi) => `<g class="u${moi ? ' on' : ''}"><rect x="${x}" y="${y}" width="28" height="${h}" rx="13"/>${mid(x + 14, y + h / 2 + 3, 'Mux', 'mx')}${mid(x + 14, y + 20, tren, 'mx')}${mid(x + 14, y + h - 12, duoi, 'mx')}</g>`;
    const [cao, than, cap] = {
      bne: [180, ctl('M52 30H190', 8, 34, 'Branch') + w('M52 60H190') + txt(8, 64, 'Zero') + w('M110 60V100H130') + khoi(130, 87, 42, 26, 'NOT', 1) + w('M172 100H190') + ctl('M52 130H190', 8, 134, 'Bne') +
        khoi(190, 17, 56, 56, 'AND') + khoi(190, 87, 56, 56, 'AND', 1) + w('M246 45H272V68H300') + w('M246 115H272V92H300') + khoi(300, 52, 56, 56, 'OR', 1) +
        ctl('M356 80H372V168H454V132', 380, 163, 'PCSrc') + txt(384, 52, 'PC + 4') + w('M420 48H440') + txt(384, 116, 'Đích') + w('M414 112H440') + mux(440, 30, 100, '0', '1') + w('M468 80H500') + khoi(500, 58, 46, 44, 'PC'),
        'bne: đảo Zero rồi AND với tín hiệu Bne. PCSrc = Branch·Zero + Bne·(NOT Zero).'],
      ext: [172, txt(6, 84, 'Instruction[15–0]') + w('M98 80H140V40H170') + w('M140 80V120H170') + khoi(170, 20, 104, 40, 'Sign-extend', 0, '16 → 32 bit') + khoi(170, 100, 104, 40, 'Zero-extend', 1, '16 → 32 bit') +
        w('M274 40H330') + w('M274 120H330') + mux(330, 20, 120, '1', '0', 1) + ctl('M344 166V142', 352, 162, 'ExtOp (từ Control)') + w('M358 80H410') + khoi(410, 58, 130, 44, 'Mux ALUSrc', 0, 'ngõ 1, rồi vào ALU'),
        'andi, ori: hằng phải mở rộng bằng 0, nên thêm Zero-extend và Mux chọn. ExtOp = 0 với andi/ori, = 1 với lw/sw/beq.'],
      jump: [212, txt(6, 44, 'Instruction[25–0]') + w('M98 40H140') + khoi(140, 20, 90, 40, 'Shift left 2', 1, '26 → 28 bit') + w('M230 40H270') + khoi(270, 20, 104, 56, 'Ghép bit', 1, '4 bit + 28 bit') +
        txt(130, 104, '(PC + 4)[31–28]') + w('M216 100H250V64H270') + w('M374 48H430') + txt(232, 143, 'PC + 4') + w('M270 139H300') + txt(226, 185, 'Đích beq') + w('M274 181H300') + mux(300, 120, 80, '0', '1') +
        w('M328 160H430') + mux(430, 28, 152, '1', '0', 1) + ctl('M444 206V182', 452, 203, 'Jump (từ Control)') + w('M458 104H500') + khoi(500, 82, 46, 44, 'PC'),
        'j: dịch trái 2, ghép 4 bit cao của PC + 4, rồi thêm một Mux có tín hiệu Jump ngay trước PC.'],
    }[k];
    return `<div class="fig-box"><div class="fig-scroll"><svg class="dp hw" viewBox="0 0 556 ${cao}" role="img" aria-label="${cap}">${defs(id)}${than}</svg></div><p class="fig-cap muted">${cap} Khối tô màu là khối thêm mới.</p></div>`;
  }

  const VE = { bne: () => themLenh('bne'), ext: () => themLenh('ext'), jump: () => themLenh('jump'), datapath, nhan: () => phanCung(false), chia: () => phanCung(true) };
  function ve(root = document) {
    root.querySelectorAll('.fig[data-fig]:not([data-ok])').forEach(f => {
      const fn = VE[f.dataset.fig];
      if (!fn) return;
      f.dataset.ok = '1';
      f.innerHTML = fn();
      if (f.dataset.fig === 'datapath') f.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) chon(f, b.dataset.k); });
    });
  }
  document.querySelectorAll('.hero, .exam-head').forEach(h => h.insertAdjacentHTML('afterbegin', nenMach()));
  window.HINH = { ve };
})();
