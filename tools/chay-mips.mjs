// Chạy thật mọi lời giải MIPS trong tools/mips/*.asm bằng MARS, so với kết quả mong đợi,
// rồi xuất assets/mips-code.js (code + test) cho trang web dùng.
// Chạy: node tools/chay-mips.mjs   (đặt biến MARS_JAR nếu MARS nằm chỗ khác)
// Trong file .asm, mỗi test là 1 cặp dòng:  #@in 7\n2   và   #@out Tong: 9\nHieu: 5   (\n = xuống dòng)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const MARS = process.env.MARS_JAR || 'D:/KTMT.3/IT006.R15/Mars4_5.jar';
const dir = join(here, 'mips');
const unesc = s => s.replace(/\\n/g, '\n');
const out = {};
let loi = 0;

for (const f of readdirSync(dir).filter(f => f.endsWith('.asm')).sort()) {
  const id = basename(f, '.asm');
  const src = readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');
  const ins = [], outs = [];
  for (const line of src.split('\n')) {
    if (line.startsWith('#@in ')) ins.push(unesc(line.slice(5)));
    else if (line.startsWith('#@in')) ins.push('');
    else if (line.startsWith('#@out ')) outs.push(unesc(line.slice(6)));
  }
  if (!ins.length || ins.length !== outs.length) { console.log(`✖ ${id}: thiếu test hoặc #@in/#@out lệch nhau`); loi++; continue; }
  const tests = [];
  ins.forEach((input, i) => {
    const r = spawnSync('java', ['-jar', MARS, 'nc', join(dir, f)], { input: input + '\n', encoding: 'utf8', timeout: 20000 });
    const got = (r.stdout || '').replace(/\r\n/g, '\n').replace(/\s+$/, '');
    const want = outs[i].replace(/\s+$/, '');
    if (got !== want || r.status !== 0) {
      loi++;
      console.log(`✖ ${id} test ${i + 1}: nhập ${JSON.stringify(input)}\n  mong đợi: ${JSON.stringify(want)}\n  MARS in:  ${JSON.stringify(got)}${r.stderr ? '\n  lỗi: ' + r.stderr.split('\n')[0] : ''}`);
    }
    tests.push({ in: input, out: want });
  });
  const code = src.split('\n').filter(l => !l.startsWith('#@')).join('\n').trim() + '\n';
  out[id] = { code, tests };
  console.log(`${loi ? '·' : '✔'} ${id}: ${tests.length} test`);
}

writeFileSync(join(here, '..', 'assets', 'mips-code.js'),
  '/* TỰ SINH bởi tools/chay-mips.mjs từ tools/mips/*.asm – đừng sửa tay. Code đã chạy thật trên MARS 4.5 với các test kèm theo. */\n' +
  `var MIPS = ${JSON.stringify(out, null, 1)};\nif (typeof module !== 'undefined' && module.exports) module.exports = { MIPS };\n`);
console.log(loi ? `\n${loi} lỗi` : `\nOK – ${Object.keys(out).length} chương trình, đã ghi assets/mips-code.js`);
process.exit(loi ? 1 : 0);
