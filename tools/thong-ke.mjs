// Bảng thống kê câu hỏi theo kiến thức trên trang Học. Phân loại nằm ở cuối assets/exams.js (PHAN_LOAI, TU_LUAN).
// Chạy lại mỗi khi thêm đề hoặc sửa phân loại:
//   node tools/thong-ke.mjs          ghi bảng vào hoc.html, giữa hai dòng THONG-KE
//   node tools/thong-ke.mjs --kiem   chỉ kiểm bảng đang có khớp dữ liệu không
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

const { EXAMS, MUC } = createRequire(import.meta.url)('../assets/exams.js');

const CHUONG = { 2: 'Bộ lệnh MIPS', 3: 'Phép toán số học', 4: 'Datapath', 5: 'Pipeline' };
const GAN = 5; // số đề gần nhất dùng để xếp thứ tự ưu tiên

const de = EXAMS.filter(e => e.nhanh === 'lt'), cau = {}, tl = [];
for (const k of Object.keys(MUC)) cau[k] = [];
de.forEach((e, i) => e.parts.forEach(p => {
  if (!p.hoc) throw new Error(`${e.id} câu ${p.id}: chưa phân loại`);
  if (p.kind === 'tuluan') tl.push({ e, id: p.id, ch: p.hoc[0], ten: p.hoc[1] });
  else cau[p.muc].push({ i, e, id: p.id });
}));
const tong = Object.values(cau).flat().length, gan = ds => ds.filter(x => x.i < GAN).length, tongGan = gan(Object.values(cau).flat());
const so = (x, k = 1) => x.toFixed(k).replace('.', ','), pt = (x, t) => Math.round(x / t * 100) + '%';
const link = (e, id, chu) => `<a href="de-thi.html#${e.id}/${id}">${chu}</a>`;
const hang = Object.entries(MUC).map(([k, [ch, ten, id]]) => ({ ch, ten, id, ds: cau[k], g: gan(cau[k]) })).sort((a, b) => b.g - a.g || b.ds.length - a.ds.length);
const max = hang[0].g;
const thanh = (x, m) => `<td class="thanh"><span style="--r:${(x / m).toFixed(3)}"></span><b>${x}</b></td>`;
const theoChuong = Object.entries(CHUONG).map(([c, ten]) => { const ds = hang.filter(h => h.ch === +c); return { c, ten, g: ds.reduce((s, h) => s + h.g, 0), t: ds.reduce((s, h) => s + h.ds.length, 0) }; }).sort((a, b) => b.g - a.g);

const html = `<p>Đếm trên <b>${tong} câu</b> trắc nghiệm và điền số của ${de.length} đề lý thuyết đã chép (không tính tự luận), mỗi câu xếp vào đúng một mục kiến thức. Chương 1 chưa có câu riêng nào. Số ở cột "${GAN} đề gần nhất" là để bạn chọn học gì trước: từ ${de[GAN - 1].ma} đến ${de[0].ma}, tổng ${tongGan} câu.</p>
  <div class="tbl-scroll"><table class="ref tk">
    <tr><th>Chương</th><th>${GAN} đề gần nhất</th><th>Trung bình mỗi đề</th><th>Cả ${de.length} đề</th></tr>
${theoChuong.map(x => `    <tr><td><a href="#ch${x.c}">Chương ${x.c}. ${x.ten}</a></td>${thanh(x.g, theoChuong[0].g)}<td>${so(x.g / GAN)} câu</td><td>${x.t} câu (${pt(x.t, tong)})</td></tr>`).join('\n')}
  </table></div>
  <h3 id="tk-muc">Theo từng mục kiến thức, xếp từ hỏi nhiều tới hỏi ít</h3>
  <div class="tbl-scroll"><table class="ref tk">
    <tr><th>Kiến thức (bấm để học)</th><th>Chương</th><th>${GAN} đề gần nhất</th><th>Cả ${de.length} đề</th><th>Số đề có hỏi</th></tr>
${hang.map(h => `    <tr><td><a href="#${h.id}"><b>${h.ten}</b></a><details><summary>${h.ds.length} câu trong đề</summary>${de.map(e => { const c = h.ds.filter(x => x.e === e); return c.length ? `<span>${e.ma}: ${c.map(x => link(e, x.id, x.id)).join(', ')}</span>` : ''; }).join('')}</details></td><td>${h.ch}</td>${thanh(h.g, max)}<td>${h.ds.length} (${pt(h.ds.length, tong)})</td><td>${new Set(h.ds.map(x => x.e)).size}/${de.length}</td></tr>`).join('\n')}
  </table></div>
  <h3 id="tk-tuluan">Câu tự luận qua các năm</h3>
  <div class="tbl-scroll"><table class="ref">
    <tr><th>Đề</th><th>Câu tự luận hỏi gì</th><th>Chương</th></tr>
${tl.map(t => `    <tr><td>${link(t.e, t.id, t.e.ma)}</td><td>${t.ten}</td><td>${t.ch}</td></tr>`).join('\n')}
  </table></div>
  <div class="tip"><p>Nếu chỉ còn ít thời gian, học theo thứ tự: ${hang.slice(0, 6).map(h => `<a href="#${h.id}">${h.ten.charAt(0).toLowerCase() + h.ten.slice(1)}</a>`).join('; ')}. Sáu mục này chiếm ${pt(hang.slice(0, 6).reduce((s, h) => s + h.g, 0), tongGan)} số câu của ${GAN} đề gần nhất.</p></div>`;

const f = new URL('../hoc.html', import.meta.url), cu = readFileSync(f, 'utf8'), A = '<!-- THONG-KE: bảng do tools/thong-ke.mjs ghi, đừng sửa tay -->', B = '<!-- /THONG-KE -->';
const a = cu.indexOf(A), b = cu.indexOf(B);
if (a < 0 || b < a) throw new Error('hoc.html thiếu hai dòng THONG-KE');
const crlf = cu.includes('\r\n'), moi = cu.slice(0, a + A.length) + '\n  ' + html + '\n  ' + cu.slice(b);
const chuan = s => s.replace(/\r\n/g, '\n');
if (process.argv.includes('--kiem')) {
  if (chuan(moi) !== chuan(cu)) { console.error('Bảng trong hoc.html đã cũ, chạy: node tools/thong-ke.mjs'); process.exit(1); }
  console.log(`OK ${tong} câu, ${tl.length} câu tự luận`);
} else { writeFileSync(f, crlf ? chuan(moi).replace(/\n/g, '\r\n') : moi); console.log(`Đã ghi bảng: ${tong} câu, ${tl.length} câu tự luận`); }
