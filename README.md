# Ôn thi KTMT cuối kỳ (IT006 + CE119)

Web ôn thi môn Kiến trúc máy tính. Web tĩnh (HTML/CSS/JS thuần): không cần cài đặt, không cần build, mở `index.html` là chạy.

## Các trang

| Trang | Nội dung |
|---|---|
| `index.html` | Trang chủ: cấu trúc đề, chỗ bắt đầu |
| `hoc.html` | Học theo chương: tóm tắt, cách nhận dạng, ví dụ, lỗi hay mất điểm |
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
| `assets/hinh.js` | Hình SVG tự vẽ: datapath (bấm lệnh để tô đường đi), phần cứng nhân/chia, nền mạch đầu trang. Đặt hình bằng `<div class="fig" data-fig="datapath|nhan|chia"></div>` |

Sửa xong thì chạy bộ test của skill `lam-web-on-thi`:

```
node <thư mục skill>/scripts/kiem-tra.mjs .
```

Lời giải và gợi ý chia điểm là tham khảo do người soạn tự làm, không phải đáp án hay barem chính thức.
