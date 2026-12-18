/* Ngân hàng câu + khung đề cho "Gen đề mới". Định dạng đầy đủ: references/dinh-dang-du-lieu.md của skill.
   BANK: câu giống câu trong EXAMS, thêm id (duy nhất), tags: ['nhãn dạng'], ctx?: khóa BOI_CANH, nguon?: 'Đề 2023 câu 2' | bỏ trống = câu tự soạn.
         Lấy nguyên câu đề thật: { ref: 'examId/partId', tags: [...] }.
   KHUNG: [{ id: 'lt', nhanh: 'lt', ten: 'Đề lý thuyết tự sinh', time: 90, cungBoiCanh?: true, luat?, head?,
     slots: [{ id: '1', tag: 'nhãn', n?: 1, pts?: 1, phan?: 'Câu 1 (3 điểm)' } | { id: '2', gen: '<dạng mô-đun>', … }] }]
   cungBoiCanh: mọi câu của đề cùng 1 ctx (vd. cùng lược đồ CSDL). Điểm các ô phải cộng đủ SITE.thangDiem. */
const cauTH_ = typeof cauTH !== 'undefined' ? cauTH : require('./exams.js').cauTH;  // khai báo trong exams.js
const MIPS_B = typeof MIPS !== 'undefined' ? MIPS : require('./mips-code.js').MIPS;

// Thực hành: mỗi chương trình mẫu trong tools/mips là một câu; nhãn theo tiền tố tên file
const NHAN_TH = { io: 'io', la: 'lap', ma: 'mang', tt: 'thutuc' };
const BANK_TH = Object.keys(MIPS_B).map(mid => {
  const tag = NHAN_TH[mid.slice(0, 2)];
  const c = cauTH_(mid, mid, 1);
  return Object.assign(c, { id: 'th-' + mid, tags: [tag], ctx: 'th-tu-soan' });
});

// Lý thuyết: lấy lại câu của các đề thật (ref). Mỗi ký tự là nhãn của một câu trắc nghiệm theo thứ tự câu 1, 2, …:
// s = số học (Ch3), l = lệnh MIPS (Ch2), d = datapath (Ch4), p = pipeline (Ch5), - = bỏ (câu dùng dữ kiện của câu khác).
const EXAMS_B = typeof EXAMS !== 'undefined' ? EXAMS : require('./exams.js').EXAMS;
const NHAN_LT = { s: 'so', l: 'lenh', d: 'datapath', p: 'pipeline' };
const TAG_LT = {
  'lt-2526-1': 'sdsldlssplpddpdsdspsdddpppds',
  'lt-2425-1': 'sdsddlslppddl-pdlsdsdldddpppdd',
  'lt-2324-2': 'ds-s-ldddssddsddddpppppdspd---',
  'lt-2324-1': 'dsdlsdssdlplddsdddpdppdsppd---',
  'lt-2223-1': 'ssssdlsdsddddddddppddpppdpd---',
  'lt-2122-2': 'pssssssslpdsddddddpdddpppdd--',
  'lt-1920-1': 'dsdssdsdd-dddddppdlpdpppddddd',
  'lt-1819-1': '-slddddddddddpddp--dpdpdd',
  'lt-1819-2': 'sss-ssdp-pdpdd',
};
const BANK_LT = [];
for (const [eid, tags] of Object.entries(TAG_LT)) {
  const e = EXAMS_B.find(x => x.id === eid);
  const mcq = e.parts.filter(q => q.kind === 'mcq');
  if (mcq.length !== tags.length) throw new Error(`TAG_LT['${eid}'] có ${tags.length} nhãn, đề có ${mcq.length} câu trắc nghiệm`);
  mcq.forEach((q, i) => { if (tags[i] !== '-') BANK_LT.push({ ref: eid + '/' + q.id, tags: [NHAN_LT[tags[i]]] }); });
  e.parts.filter(q => q.kind === 'tuluan').forEach(q => BANK_LT.push({ ref: eid + '/' + q.id, tags: ['tuluan'] }));
}

var BANK = [...BANK_LT, ...BANK_TH];

var KHUNG = [
  { id: 'lt', nhanh: 'lt', ten: 'Đề lý thuyết tự sinh (IT006)', time: 80, luat: 'Đề ghép tự động từ câu của các đề cuối kỳ thật, cấu trúc như đề thật: 30 câu trắc nghiệm (0,3 điểm/câu) + 1 câu tự luận (1 điểm). Không dùng tài liệu.',
    slots: [
      { id: 'A', tag: 'so', n: 6, pts: 0.3, phan: 'Trắc nghiệm – Phép toán số học (Ch3)' },
      { id: 'B', tag: 'lenh', n: 3, pts: 0.3, phan: 'Trắc nghiệm – Lệnh MIPS (Ch2)' },
      { id: 'C', tag: 'datapath', n: 14, pts: 0.3, phan: 'Trắc nghiệm – Bộ xử lý, datapath (Ch4)' },
      { id: 'D', tag: 'pipeline', n: 7, pts: 0.3, phan: 'Trắc nghiệm – Pipeline (Ch5)' },
      { id: 'TL', tag: 'tuluan', pts: 1, phan: 'Tự luận (1 điểm)' },
    ] },
  { id: 'th', nhanh: 'th', ten: 'Đề thực hành tự sinh (CE119)', time: 75, luat: 'Đề ghép tự động từ ngân hàng bài MIPS theo Lab 1–5. Code trên MARS, không dùng tài liệu.',
    slots: [
      { id: '1', tag: 'io', pts: 2, phan: 'Câu 1 (2 điểm) – Nhập/xuất, syscall' },
      { id: '2', tag: 'lap', pts: 2.5, phan: 'Câu 2 (2,5 điểm) – Rẽ nhánh, vòng lặp' },
      { id: '3', tag: 'mang', pts: 2.5, phan: 'Câu 3 (2,5 điểm) – Mảng, con trỏ, chuỗi' },
      { id: '4', tag: 'thutuc', pts: 3, phan: 'Câu 4 (3 điểm) – Thủ tục, stack, đệ quy' },
    ] },
];
if (typeof module !== 'undefined' && module.exports) module.exports = { BANK, KHUNG };
