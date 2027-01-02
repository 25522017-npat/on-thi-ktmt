# Ôn thi KTMT cuối kỳ (IT006 + CE119)

Web ôn thi môn Kiến trúc máy tính. Web tĩnh (HTML/CSS/JS thuần): không cần cài đặt, không cần build, mở `index.html` là chạy.

## Các trang

| Trang | Nội dung |
|---|---|
| `index.html` | Trang chủ: cấu trúc đề, chỗ bắt đầu |
| `hoc.html` | Học theo chương: thống kê đề hay hỏi mục nào, kiến thức kèm ví dụ, công cụ chạy từng bước, câu tự kiểm tra |
| `de-thi.html` | Đề các năm (viết lại theo video giải đề): bấm chọn đáp án là chấm ngay, có thanh điểm; lời giải, gợi ý chia điểm |
| `luyen-tap.html` | Trắc nghiệm theo chương, thi thử có đồng hồ, gen đề mới theo mã, câu sai, thống kê |

Tiến độ luyện tập lưu trong trình duyệt của người học (localStorage), không gửi đi đâu.

## Sửa nội dung

| File | Chứa |
|---|---|
| `assets/site.js` | Tên web, chương, nhóm đề, menu |
| `assets/quiz-data.js` | Câu trắc nghiệm |
| `assets/exams.js` | Đề các năm, lời giải, bối cảnh dùng chung |
| `assets/bank.js` | Ngân hàng câu, khung đề cho Gen đề mới |
| `assets/hinh.js` | Hình SVG tự vẽ: datapath (bấm lệnh để tô đường đi), phần cứng nhân/chia, khối thêm vào cho bne, andi/ori, j, nền mạch đầu trang. Đặt hình bằng `<div class="fig" data-fig="datapath|nhan|chia|bne|ext|jump"></div>` |
| `assets/mo-phong.js` | Công cụ chạy từng bước: nhân, chia, cộng có tràn, mã máy, các ngõ datapath, critical path, pipeline. Đặt bằng `<div class="mp" data-mp="…" data-v="…"></div>`; gắn vào lời giải đề bằng bảng `HINH_GIAI` cuối `assets/exams.js` |
| `tools/thong-ke.mjs` | Ghi bảng thống kê vào `hoc.html`. Phân loại từng câu nằm ở cuối `assets/exams.js`; thêm đề hoặc sửa phân loại thì chạy `node tools/thong-ke.mjs` |

Link tới một câu của đề: `de-thi.html#lt-2526-1/15` (mã đề / số câu).

Sửa xong thì chạy test (Git Bash, trong thư mục web):

```
WEB="$(pwd)" node --test tests/du-lieu.test.mjs tests/hoc.test.mjs
```

Lời giải và gợi ý chia điểm là tham khảo do người soạn tự làm, không phải đáp án hay barem chính thức.
