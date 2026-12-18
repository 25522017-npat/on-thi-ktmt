/* Cấu hình web. Định dạng đầy đủ: references/dinh-dang-du-lieu.md của skill lam-web-on-thi. */
var SITE = {
  id: 'ktmt-ck',
  ten: 'Ôn thi KTMT cuối kỳ (IT006 + CE119)',
  mon: 'Kiến trúc máy tính', maMon: 'IT006 + CE119', truong: 'Trường ĐH Công nghệ Thông tin – ĐHQG-HCM',
  brand: ['KTMT', 'ôn thi cuối kỳ'],
  thangDiem: 10,
  chuong: [
    { so: 1, ten: 'Khái niệm cơ bản & hiệu suất' },
    { so: 2, ten: 'Kiến trúc bộ lệnh MIPS' },
    { so: 3, ten: 'Phép toán số học' },
    { so: 4, ten: 'Bộ xử lý – datapath' },
    { so: 5, ten: 'Pipeline' },
    { so: 6, ten: 'Thực hành MIPS trên MARS (CE119)' },
  ],
  nhanh: [{ id: 'lt', ten: 'Lý thuyết IT006' }, { id: 'th', ten: 'Thực hành CE119' }],
  nav: [
    { id: 'home', label: 'Trang chủ', href: 'index.html' },
    { id: 'hoc', label: 'Học theo chương', href: 'hoc.html' },
    { id: 'dethi', label: 'Đề các năm', href: 'de-thi.html' },
    { id: 'luyentap', label: 'Luyện tập', href: 'luyen-tap.html' },
  ],
};
if (typeof module !== 'undefined' && module.exports) module.exports = { SITE };
