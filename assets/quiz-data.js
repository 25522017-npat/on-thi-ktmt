/* Trắc nghiệm theo chương. File sinh bởi tools/tao-quiz.mjs, sửa nội dung ở đó rồi chạy lại. */
var QUIZ = [
 {
  "id": "c1-001",
  "ch": 1,
  "topic": "Thành phần máy tính",
  "q": "Năm thành phần cơ bản của máy tính là gì?",
  "opts": [
   "Ngõ nhập (input), ngõ xuất (output), bộ nhớ (memory), đường dữ liệu (datapath), khối điều khiển (control)",
   "CPU, RAM, ổ cứng, màn hình, bàn phím",
   "ALU, thanh ghi, cache, bus, bộ nhớ",
   "Phần cứng, hệ điều hành, trình biên dịch, ứng dụng, mạng"
  ],
  "a": 0,
  "ex": "Slide liệt kê 5 thành phần: input, output, memory, datapath, control. Datapath và control gộp lại gọi là bộ xử lý (processor). Các phương án kia trộn tên thiết bị cụ thể hoặc các lớp phần mềm, không phải 5 thành phần chức năng.",
  "src": "slide Ch1a tr. 50"
 },
 {
  "id": "c1-002",
  "ch": 1,
  "topic": "Bộ xử lý",
  "q": "Bộ xử lý (processor) gồm hai phần nào?",
  "opts": [
   "ALU và Cache",
   "Datapath và Control",
   "Bộ nhớ và Thanh ghi",
   "Input và Output"
  ],
  "a": 1,
  "ex": "Datapath thực hiện tính toán, Control điều khiển datapath, bộ nhớ và I/O theo từng lệnh (slide ví như cơ bắp và bộ não). ALU là một khối bên trong datapath; cache là bộ nhớ đệm.",
  "src": "slide Ch1a tr. 58, 63"
 },
 {
  "id": "c1-003",
  "ch": 1,
  "topic": "Bộ nhớ",
  "q": "Bộ nhớ đệm (cache) bên trong bộ xử lý được làm bằng công nghệ nào?",
  "opts": [
   "DRAM",
   "SRAM",
   "Flash",
   "ROM"
  ],
  "a": 1,
  "ex": "Cache dùng SRAM: nhanh, đắt, ít dày đặc hơn DRAM. DRAM (chậm hơn, rẻ) dùng cho bộ nhớ chính. Flash là bộ nhớ thứ cấp; ROM chứa BIOS.",
  "src": "slide Ch1a tr. 56, 60"
 },
 {
  "id": "c1-004",
  "ch": 1,
  "topic": "Bộ nhớ",
  "q": "Loại bộ nhớ nào là bộ nhớ thứ cấp, không mất dữ liệu khi tắt nguồn (nonvolatile)?",
  "opts": [
   "SRAM",
   "DRAM",
   "Flash",
   "Cache"
  ],
  "a": 2,
  "ex": "Flash, ổ cứng, CD/DVD là bộ nhớ thứ cấp nonvolatile. RAM (cả SRAM, DRAM) là volatile: mất nguồn là mất dữ liệu; cache cũng là SRAM.",
  "src": "slide Ch1a tr. 56"
 },
 {
  "id": "c1-005",
  "ch": 1,
  "topic": "Các lớp phần mềm",
  "q": "Phần mềm nào chuyển chương trình viết bằng ngôn ngữ cấp cao (HLL) sang mã máy?",
  "opts": [
   "Trình biên dịch (compiler)",
   "Hệ điều hành (operating system)",
   "Trình điều khiển thiết bị (driver)",
   "BIOS"
  ],
  "a": 0,
  "ex": "Trình biên dịch thuộc phần mềm hệ thống, chuyển mã HLL sang mã máy. Hệ điều hành lo nhập/xuất, quản lý bộ nhớ, lập lịch; không dịch chương trình.",
  "src": "slide Ch1a tr. 43, 47"
 },
 {
  "id": "c1-006",
  "ch": 1,
  "topic": "Phân loại máy tính",
  "q": "Máy tính được tối ưu cho một chức năng cụ thể, tích hợp trong máy giặt, xe hơi, điện thoại… thuộc loại nào?",
  "opts": [
   "Máy tính cá nhân (personal computer)",
   "Máy tính nhúng (embedded computer)",
   "Máy chủ (server)",
   "Siêu máy tính (supercomputer)"
  ],
  "a": 1,
  "ex": "Máy tính nhúng nhỏ gọn, tốc độ không cần cao, tối ưu cho một số chức năng. Máy tính cá nhân là đa dụng; máy chủ và siêu máy tính phục vụ tính toán lớn.",
  "src": "slide Ch1a tr. 34, 41"
 },
 {
  "id": "c1-007",
  "ch": 1,
  "topic": "Đơn vị đo",
  "q": "1 petabyte bằng bao nhiêu byte (theo cách tính lũy thừa 2 trong slide)?",
  "opts": [
   "2⁴⁰ byte",
   "2³⁰ byte",
   "2⁶⁰ byte",
   "2⁵⁰ byte"
  ],
  "a": 3,
  "ex": "1 terabyte = 2⁴⁰ byte; 1 petabyte = 2¹⁰ terabyte = 2⁵⁰ byte. 2³⁰ là gigabyte, 2⁶⁰ là exabyte.",
  "src": "slide Ch1a tr. 41"
 },
 {
  "id": "c1-008",
  "ch": 1,
  "topic": "Hiệu suất",
  "q": "Một chương trình chạy 15 s trên máy A có tần số 3 GHz. Máy B cần số chu kỳ clock gấp 1,5 lần máy A cho cùng chương trình. Muốn B chạy chương trình trong 9 s thì tần số của B phải là bao nhiêu?",
  "opts": [
   "5 GHz",
   "4,5 GHz",
   "3,6 GHz",
   "7,5 GHz"
  ],
  "a": 3,
  "ex": "Số chu kỳ của A = 15 × 3·10⁹ = 45·10⁹; của B = 1,5 × 45·10⁹ = 67,5·10⁹. Tần số B = 67,5·10⁹ / 9 = 7,5 GHz. 5 GHz là kết quả khi quên hệ số 1,5.",
  "src": "slide Ch1b tr. 9–10 (ví dụ 1, đổi số)"
 },
 {
  "id": "c1-009",
  "ch": 1,
  "topic": "Hiệu suất",
  "q": "Máy A: chu kỳ clock 300 ps, CPI 2,0. Máy B: chu kỳ 400 ps, CPI 1,8 (cùng tập lệnh, cùng chương trình). Kết luận nào đúng?",
  "opts": [
   "B nhanh hơn A 1,2 lần",
   "A nhanh hơn B 1,33 lần",
   "A nhanh hơn B 1,2 lần",
   "Hai máy nhanh như nhau"
  ],
  "a": 2,
  "ex": "Thời gian = số lệnh × CPI × chu kỳ. A: 600·I ps; B: 720·I ps. A nhanh hơn 720/600 = 1,2 lần. 1,33 là tỉ lệ chu kỳ clock, bỏ quên CPI.",
  "src": "slide Ch1b tr. 11–12 (ví dụ 2, đổi số)"
 },
 {
  "id": "c1-010",
  "ch": 1,
  "topic": "Hiệu suất",
  "q": "Một chương trình có 4·10⁹ lệnh chạy hết 2 giây. Tốc độ tính theo MIPS (million instructions per second) là?",
  "opts": [
   "2·10⁹ MIPS",
   "8000 MIPS",
   "2000 MIPS",
   "500 MIPS"
  ],
  "a": 2,
  "ex": "MIPS = số lệnh / (thời gian × 10⁶) = 4·10⁹ / (2 × 10⁶) = 2000. 2·10⁹ là IPS (chưa chia 10⁶).",
  "src": "slide Ch1b tr. 8"
 },
 {
  "id": "c1-011",
  "ch": 1,
  "topic": "Hiệu suất",
  "q": "Ba nhóm lệnh có CPI lần lượt 1, 3, 4. Đoạn code 1 có số lệnh mỗi nhóm là 3, 1, 2; đoạn code 2 là 6, 1, 1. Phát biểu nào đúng?",
  "opts": [
   "Đoạn 2 nhiều lệnh hơn nên chạy chậm hơn",
   "Đoạn 1 nhiều lệnh hơn và chạy chậm hơn",
   "Đoạn 2 nhiều lệnh hơn nhưng chạy nhanh hơn",
   "Hai đoạn chạy cùng số chu kỳ"
  ],
  "a": 2,
  "ex": "Đoạn 1: 6 lệnh, 3·1 + 1·3 + 2·4 = 14 chu kỳ. Đoạn 2: 8 lệnh, 6·1 + 1·3 + 1·4 = 13 chu kỳ. Nhiều lệnh hơn chưa chắc chậm hơn; phải tính số chu kỳ.",
  "src": "slide Ch1b tr. 13–15 (ví dụ 3, đổi số)"
 },
 {
  "id": "c1-012",
  "ch": 1,
  "topic": "Hiệu suất",
  "q": "Kiến trúc tập lệnh (ISA) tác động đến yếu tố nào của thời gian CPU?",
  "opts": [
   "Chỉ số lượng lệnh",
   "Cả số lượng lệnh, CPI và tần số xung clock",
   "Chỉ CPI",
   "Chỉ tần số xung clock"
  ],
  "a": 1,
  "ex": "Bảng tóm tắt trong slide: ISA quyết định lệnh nào cần để làm một chức năng, số chu kỳ mỗi lệnh và tần số clock, nên tác động cả 3 yếu tố. Thuật toán và ngôn ngữ tác động số lệnh và CPI.",
  "src": "slide Ch1b tr. 19"
 },
 {
  "id": "c2-001",
  "ch": 2,
  "topic": "Toán hạng",
  "q": "Loại nào KHÔNG phải là một trong 3 loại toán hạng của lệnh MIPS?",
  "opts": [
   "Toán hạng thanh ghi (register operand)",
   "Toán hạng bộ nhớ (memory operand)",
   "Toán hạng ngăn xếp (stack operand)",
   "Toán hạng hằng (immediate operand)"
  ],
  "a": 2,
  "ex": "MIPS chỉ có 3 loại: thanh ghi, bộ nhớ, hằng. Ngăn xếp chỉ là một vùng bộ nhớ được truy cập bằng lw/sw qua $sp.",
  "src": "slide Ch2 tr. 16, 37"
 },
 {
  "id": "c2-002",
  "ch": 2,
  "topic": "Toán hạng bộ nhớ",
  "q": "Địa chỉ nào hợp lệ cho lệnh lw (truy cập một word)?",
  "opts": [
   "0x10010006",
   "0x1001000A",
   "0x10010003",
   "0x10010008"
  ],
  "a": 3,
  "ex": "Ràng buộc căn lề (alignment restriction): địa chỉ word phải là bội của 4, tức 2 bit cuối bằng 0. Chỉ 0x…08 thỏa; 6, A, 3 không chia hết cho 4.",
  "src": "slide Ch2 tr. 20, 34"
 },
 {
  "id": "c2-003",
  "ch": 2,
  "topic": "Toán hạng bộ nhớ",
  "q": "Mảng word A có địa chỉ nền trong $s6. Lệnh nào nạp đúng A[5] vào $t0?",
  "opts": [
   "lw $t0, 5($s6)",
   "sw $t0, 20($s6)",
   "lw $t0, 20($s6)",
   "lw $t0, 24($s6)"
  ],
  "a": 2,
  "ex": "Mỗi word 4 byte nên offset = 5 × 4 = 20. Offset 5 là lỗi quên nhân 4 (slide nhắc ở ví dụ A[8] → 32); sw là ghi chứ không nạp; 24 là A[6].",
  "src": "slide Ch2 tr. 22–23"
 },
 {
  "id": "c2-004",
  "ch": 2,
  "topic": "Biểu diễn lệnh",
  "q": "Các trường của lệnh R-format từ bit cao xuống bit thấp (kèm số bit) là?",
  "opts": [
   "op(6) rd(5) rs(5) rt(5) shamt(5) funct(6)",
   "op(6) rs(5) rt(5) immediate(16)",
   "op(6) rs(5) rt(5) rd(5) shamt(5) funct(6)",
   "op(6) rs(5) rt(5) rd(5) funct(6) shamt(5)"
  ],
  "a": 2,
  "ex": "R-format: op, rs, rt, rd, shamt, funct = 6+5+5+5+5+6 = 32 bit. Viết hợp ngữ thì rd đứng trước (add rd, rs, rt) nhưng trong mã máy rs, rt đứng trước rd. op rs rt immediate là I-format.",
  "src": "slide Ch2 (tiếp theo 1) tr. 6–9; thẻ MIPS Reference Data"
 },
 {
  "id": "c2-005",
  "ch": 2,
  "topic": "Biểu diễn lệnh",
  "q": "Mã máy của lệnh add $t0, $s1, $s2 là?",
  "opts": [
   "0x02514020",
   "0x01128020",
   "0x02324022",
   "0x02324020"
  ],
  "a": 3,
  "ex": "op = 0, rs = $s1 = 17, rt = $s2 = 18, rd = $t0 = 8, shamt = 0, funct = 0x20 → 000000 10001 10010 01000 00000 100000 = 0x02324020. 0x02514020 đảo rs/rt; funct 0x22 là sub.",
  "src": "slide Ch2 (tiếp theo 1) tr. 9–15"
 },
 {
  "id": "c2-006",
  "ch": 2,
  "topic": "Phép logic",
  "q": "Lệnh sll $t1, $t0, 3 tương đương phép nào (khi không tràn)?",
  "opts": [
   "$t1 = $t0 × 3",
   "$t1 = $t0 × 8",
   "$t1 = $t0 / 8",
   "$t1 = $t0 + 3"
  ],
  "a": 1,
  "ex": "Dịch trái k bit = nhân 2ᵏ, nên dịch 3 bit là nhân 8. Slide dùng sll …, 2 để nhân chỉ số mảng với 4. Dịch phải (srl) mới là chia.",
  "src": "slide Ch2 tr. 26; Ch2 (tiếp theo 1) tr. 27–28"
 },
 {
  "id": "c2-007",
  "ch": 2,
  "topic": "Lệnh nhảy",
  "q": "Lệnh beq ở địa chỉ 0x00400010 có trường offset = 3. Nếu rẽ nhánh, địa chỉ lệnh tiếp theo là?",
  "opts": [
   "0x0040001C",
   "0x00400020",
   "0x00400017",
   "0x00400013"
  ],
  "a": 1,
  "ex": "Đích = (PC + 4) + offset × 4 = 0x00400014 + 12 = 0x00400020. 0x0040001C là quên cộng 4; 0x00400017 là quên nhân 4.",
  "src": "slide Ch2 (tiếp theo 1) tr. 33; thẻ MIPS Reference Data (BranchAddr)"
 },
 {
  "id": "c2-008",
  "ch": 2,
  "topic": "Lệnh nhảy",
  "q": "Lệnh j ở địa chỉ 0x00400008 có trường address (26 bit) = 0x0100005. Địa chỉ đích là?",
  "opts": [
   "0x00100005",
   "0x00400018",
   "0x0040001C",
   "0x00400014"
  ],
  "a": 3,
  "ex": "JumpAddr = {4 bit cao của PC + 4, address, 00} = 0x0 | (0x0100005 << 2) = 0x00400014. 0x00100005 là quên dịch trái 2 bit.",
  "src": "thẻ MIPS Reference Data (JumpAddr)"
 },
 {
  "id": "c2-009",
  "ch": 2,
  "topic": "So sánh",
  "q": "Biết $s1 = 0xFFFFFFFF, $s2 = 0x00000001. Sau slt $t0, $s1, $s2 và sltu $t1, $s1, $s2 thì $t0, $t1 bằng?",
  "opts": [
   "0 và 1",
   "1 và 0",
   "1 và 1",
   "0 và 0"
  ],
  "a": 1,
  "ex": "slt so có dấu: −1 < 1 nên $t0 = 1. sltu so không dấu: 4294967295 < 1 sai nên $t1 = 0. Nhầm hai lệnh sẽ ra 0 và 1.",
  "src": "slide Ch2 (tiếp theo 1) tr. 35–36; Ch2 tr. 39–44 (số có dấu/không dấu)"
 },
 {
  "id": "c2-010",
  "ch": 2,
  "topic": "Thủ tục",
  "q": "Lệnh jal Proc làm gì?",
  "opts": [
   "Lưu PC vào $sp rồi nhảy tới Proc",
   "Nhảy tới địa chỉ chứa trong $ra",
   "Lưu PC + 4 vào $ra rồi nhảy tới Proc",
   "Lưu PC + 4 vào $v0 rồi nhảy tới Proc"
  ],
  "a": 2,
  "ex": "jal (jump and link): R[31] = PC + 4 rồi nhảy. Thủ tục trả về bằng jr $ra. \"Nhảy tới địa chỉ trong $ra\" là jr $ra; $sp là con trỏ ngăn xếp, $v0 chứa giá trị trả về.",
  "src": "slide Ch2 (tiếp theo 2) tr. 10–11"
 },
 {
  "id": "c2-011",
  "ch": 2,
  "topic": "Thủ tục",
  "q": "Thủ tục được gọi (callee) muốn dùng thanh ghi $s0. Theo quy ước MIPS, nó phải làm gì?",
  "opts": [
   "Không cần làm gì vì $s0 là thanh ghi tạm",
   "Lưu $s0 vào ngăn xếp ở đầu thủ tục và khôi phục trước khi trả về",
   "Báo cho thủ tục gọi (caller) lưu $s0",
   "Chỉ được dùng $s0 nếu đã lưu $ra"
  ],
  "a": 1,
  "ex": "$s0–$s7 là thanh ghi được bảo toàn qua lời gọi (preserved across call = Yes) nên callee phải tự lưu/khôi phục. $t0–$t9 mới là thanh ghi tạm không cần bảo toàn.",
  "src": "slide Ch2 (tiếp theo 2) tr. 16–22; thẻ MIPS Reference Data (bảng thanh ghi)"
 },
 {
  "id": "c3-001",
  "ch": 3,
  "topic": "Tràn số",
  "q": "Cộng hai số có dấu bù 2 dạng 4 bit: 0101 + 0100. Kết quả 4 bit và cờ tràn là?",
  "opts": [
   "1001, không tràn",
   "1001, có tràn",
   "0001, có tràn",
   "1001 = 9 nên kết quả đúng"
  ],
  "a": 1,
  "ex": "5 + 4 = 9 vượt phạm vi 4 bit có dấu (−8…7). Kết quả 1001 là −7 (hai số dương cộng ra số âm). Overflow = c₃ XOR c₄ = 1 XOR 0 = 1.",
  "src": "slide Ch3 tr. 7–9"
 },
 {
  "id": "c3-002",
  "ch": 3,
  "topic": "Tràn số",
  "q": "Số nguyên có dấu bù 2 dạng 8 bit biểu diễn được trong khoảng nào?",
  "opts": [
   "−127 đến 127",
   "−128 đến 127",
   "−128 đến 128",
   "0 đến 255"
  ],
  "a": 1,
  "ex": "n bit có dấu bù 2: −2ⁿ⁻¹ đến 2ⁿ⁻¹ − 1, với n = 8 là −128…127. 0…255 là số không dấu; −127…127 là dạng dấu-độ lớn.",
  "src": "slide Ch3 tr. 7"
 },
 {
  "id": "c3-003",
  "ch": 3,
  "topic": "Phép trừ",
  "q": "Phần cứng thực hiện phép trừ A − B bằng cách nào?",
  "opts": [
   "A + bù 1(B)",
   "bù 2(A) + B",
   "A + B rồi lấy bù 2 kết quả",
   "A + bù 1(B) + 1"
  ],
  "a": 3,
  "ex": "A − B = A + (−B) = A + bù 2(B) = A + bù 1(B) + 1. Thiếu \"+1\" là lỗi hay gặp.",
  "src": "slide Ch3 tr. 6"
 },
 {
  "id": "c3-004",
  "ch": 3,
  "topic": "Phép nhân",
  "q": "Phần cứng nhân (phiên bản trong slide) nhân hai số 32 bit cần bao nhiêu vòng lặp?",
  "opts": [
   "33",
   "64",
   "16",
   "32"
  ],
  "a": 3,
  "ex": "Nhân hai số n bit lặp n lần, mỗi vòng xét 1 bit của số nhân. 33 (n + 1) là số vòng của phép chia, dễ nhầm.",
  "src": "slide Ch3 tr. 12, 14"
 },
 {
  "id": "c3-005",
  "ch": 3,
  "topic": "Phép nhân",
  "q": "Nhân 0110 × 0011 (4 bit không dấu) bằng phần cứng nhân: Multiplicand 8 bit dịch trái, Multiplier 4 bit dịch phải, Product 8 bit. Sau vòng lặp thứ 2, Multiplicand và Product là?",
  "opts": [
   "0000 1100 và 0001 0010",
   "0001 1000 và 0000 0110",
   "0000 1100 và 0000 0110",
   "0001 1000 và 0001 0010"
  ],
  "a": 3,
  "ex": "Vòng 1: bit 0 = 1 → Product = 6; Multiplicand dịch thành 12. Vòng 2: bit 1 = 1 → Product = 6 + 12 = 18 = 0001 0010; Multiplicand dịch thành 24 = 0001 1000. Quên dịch Multiplicand ở cuối vòng 2 sẽ ra 0000 1100.",
  "src": "slide Ch3 tr. 13–16"
 },
 {
  "id": "c3-006",
  "ch": 3,
  "topic": "Phép nhân",
  "q": "Sau lệnh mult $s0, $s1, muốn đưa 32 bit thấp của tích vào $t0 thì dùng lệnh nào?",
  "opts": [
   "mfhi $t0",
   "mul $t0, $s0, $s1 là bắt buộc",
   "mflo $t0",
   "lw $t0, LO"
  ],
  "a": 2,
  "ex": "mult ghi tích 64 bit vào HI (32 bit cao) và LO (32 bit thấp); mflo lấy LO, mfhi lấy HI. mul là một cách khác (tính lại phép nhân), không bắt buộc; LO không phải ô nhớ nên không dùng lw.",
  "src": "slide Ch3 tr. 18"
 },
 {
  "id": "c3-007",
  "ch": 3,
  "topic": "Phép chia",
  "q": "Chia 13 / 3 (số không dấu 8 bit) bằng phần cứng chia: thanh ghi Divisor và Remainder 16 bit. Sau khi khởi tạo, Divisor và Remainder là?",
  "opts": [
   "0x0003 và 0x0D00",
   "0x000D và 0x0300",
   "0x0300 và 0x000D",
   "0x0003 và 0x000D"
  ],
  "a": 2,
  "ex": "Khởi tạo: số chia đặt ở nửa cao thanh ghi Divisor (3 → 0x0300), số bị chia ở nửa thấp Remainder (13 = 0x000D), Quotient = 0.",
  "src": "slide Ch3 tr. 22"
 },
 {
  "id": "c3-008",
  "ch": 3,
  "topic": "Phép chia",
  "q": "Trong giải thuật chia, sau bước Remainder = Remainder − Divisor mà Remainder < 0 thì làm gì?",
  "opts": [
   "Dịch Quotient trái và đặt bit thấp nhất = 1",
   "Dừng giải thuật vì đã chia xong",
   "Cộng lại Divisor vào Remainder, dịch Quotient trái và đặt bit thấp nhất = 0",
   "Dịch Divisor sang trái 1 bit"
  ],
  "a": 2,
  "ex": "Remainder âm nghĩa là trừ quá tay: khôi phục bằng cách cộng lại Divisor, ghi 0 vào Quotient. Remainder ≥ 0 mới ghi 1. Sau đó luôn dịch Divisor sang phải (không phải trái).",
  "src": "slide Ch3 tr. 23"
 },
 {
  "id": "c3-009",
  "ch": 3,
  "topic": "Phép nhân",
  "q": "Cách đơn giản để nhân hai số có dấu được slide trình bày là?",
  "opts": [
   "Nhân trực tiếp hai số bù 2 bằng phần cứng không dấu",
   "Nhân phần trị tuyệt đối, rồi xác định dấu tích bằng XOR hai bit dấu",
   "Đổi cả hai số sang bù 1 rồi nhân",
   "Cộng hai bit dấu để ra dấu của tích"
  ],
  "a": 1,
  "ex": "Tách dấu: nhân phần trị tuyệt đối, dấu tích = dấu₁ XOR dấu₂ (khác dấu thì âm). Nhân thẳng bù 2 bằng phần cứng không dấu cho kết quả sai với số âm.",
  "src": "slide Ch3 tr. 17"
 },
 {
  "id": "c4-001",
  "ch": 4,
  "topic": "Datapath",
  "q": "Lệnh nào KHÔNG thuộc 8 lệnh mà datapath đơn chu kỳ của Chương 4 hỗ trợ?",
  "opts": [
   "slt",
   "beq",
   "addi",
   "sw"
  ],
  "a": 2,
  "ex": "8 lệnh: lw, sw, add, sub, and, or, slt, beq. addi (và j, andi, ori…) phải bổ sung datapath/control mới chạy được: đây là dạng câu tự luận hay gặp.",
  "src": "slide Ch4 tr. 3, 6"
 },
 {
  "id": "c4-002",
  "ch": 4,
  "topic": "Công đoạn",
  "q": "Thứ tự 5 công đoạn thực thi lệnh MIPS là?",
  "opts": [
   "IF → EX → ID → MEM → WB",
   "ID → IF → EX → WB → MEM",
   "IF → ID → MEM → EX → WB",
   "IF → ID → EX (ALU) → MEM → WB"
  ],
  "a": 3,
  "ex": "Nạp lệnh, giải mã và đọc toán hạng, dùng ALU, truy xuất bộ nhớ, ghi kết quả. MEM sau EX vì lw/sw cần ALU tính địa chỉ trước.",
  "src": "slide Ch4 tr. 6, 14"
 },
 {
  "id": "c4-003",
  "ch": 4,
  "topic": "Tín hiệu điều khiển",
  "q": "Với lệnh lw, các tín hiệu RegDst, ALUSrc, MemtoReg lần lượt là?",
  "opts": [
   "1, 0, 0",
   "0, 1, 1",
   "0, 1, 0",
   "X, 1, X"
  ],
  "a": 1,
  "ex": "lw ghi vào rt (RegDst = 0), cộng với hằng offset (ALUSrc = 1), dữ liệu ghi lấy từ Data Memory (MemtoReg = 1). 1, 0, 0 là của lệnh R; X, 1, X là của sw.",
  "src": "slide Ch4 tr. 73"
 },
 {
  "id": "c4-004",
  "ch": 4,
  "topic": "Tín hiệu điều khiển",
  "q": "Với lệnh sw, tín hiệu nào có giá trị X (không quan tâm)?",
  "opts": [
   "ALUSrc và MemWrite",
   "RegDst và MemtoReg",
   "RegWrite và Branch",
   "MemRead và ALUOp"
  ],
  "a": 1,
  "ex": "sw không ghi thanh ghi (RegWrite = 0) nên chọn thanh ghi đích (RegDst) và chọn dữ liệu ghi (MemtoReg) không ảnh hưởng: X. ALUSrc = 1, MemWrite = 1, MemRead = 0, Branch = 0 đều phải xác định.",
  "src": "slide Ch4 tr. 73"
 },
 {
  "id": "c4-005",
  "ch": 4,
  "topic": "Data Memory",
  "q": "Khối Data Memory: MemRead và MemWrite có thể cùng bằng 1 không?",
  "opts": [
   "Có, khi chạy lệnh sw",
   "Có, khi chạy lệnh lw",
   "Có, khi chạy lệnh beq",
   "Không, tại một thời điểm chỉ một tín hiệu được bật"
  ],
  "a": 3,
  "ex": "Slide: chỉ một trong hai tín hiệu được bật tại bất kỳ thời điểm nào. lw: MemRead = 1, MemWrite = 0; sw: ngược lại; beq và lệnh R: cả hai bằng 0.",
  "src": "slide Ch4 tr. 52"
 },
 {
  "id": "c4-006",
  "ch": 4,
  "topic": "ALU control",
  "q": "Mã 4 bit ALU control cho lệnh slt là?",
  "opts": [
   "0111",
   "0110",
   "0010",
   "0001"
  ],
  "a": 0,
  "ex": "AND 0000, OR 0001, add 0010, sub 0110, slt 0111. slt dùng phép trừ để so sánh nên dễ nhầm với 0110.",
  "src": "slide Ch4 tr. 76–77"
 },
 {
  "id": "c4-007",
  "ch": 4,
  "topic": "Rẽ nhánh",
  "q": "Lệnh beq rẽ nhánh khi nào?",
  "opts": [
   "Branch = 1 và cờ Zero = 0",
   "Chỉ cần Branch = 1",
   "ALUSrc = 1 và Zero = 1",
   "Branch = 1 và cờ Zero của ALU = 1"
  ],
  "a": 3,
  "ex": "ALU trừ hai thanh ghi (ALUOp = 01); bằng nhau thì Zero = 1. PCSrc = Branch AND Zero chọn địa chỉ nhảy. Zero = 0 là điều kiện của bne. beq so hai thanh ghi nên ALUSrc = 0.",
  "src": "slide Ch4 tr. 49, 73"
 },
 {
  "id": "c4-008",
  "ch": 4,
  "topic": "Rẽ nhánh",
  "q": "Vì sao trên đường tính địa chỉ rẽ nhánh có khối Shift left 2?",
  "opts": [
   "Offset tính theo số lệnh (word), phải nhân 4 để ra số byte",
   "Để mở rộng offset từ 16 lên 32 bit",
   "Để chia offset cho 4",
   "Để lấy 4 bit cao của PC"
  ],
  "a": 0,
  "ex": "Mỗi lệnh 4 byte nên offset × 4 = dịch trái 2 bit. Mở rộng 16 → 32 bit là việc của Sign-extend (đứng trước Shift left 2).",
  "src": "slide Ch4 tr. 33, 49"
 },
 {
  "id": "c4-009",
  "ch": 4,
  "topic": "Sign-extend",
  "q": "Trường immediate 16 bit 0xFFF0 sau khi qua khối Sign-extend thành?",
  "opts": [
   "0xFFFFFFF0",
   "0x0000FFF0",
   "0xFFF00000",
   "0x000FFF00"
  ],
  "a": 0,
  "ex": "Bit 15 = 1 (số âm, −16) nên chép bit dấu ra 16 bit cao: 0xFFFFFFF0. 0x0000FFF0 là zero-extend (dùng cho andi/ori).",
  "src": "slide Ch4 tr. 29 (giải mã lw); thẻ MIPS Reference Data (SignExtImm)"
 },
 {
  "id": "c4-010",
  "ch": 4,
  "topic": "Đơn chu kỳ",
  "q": "Thời gian trễ: I-Mem 250ps, Regs 150ps, Mux 25ps, ALU 200ps, D-Mem 300ps (các khối khác bằng 0). Chu kỳ clock của bộ xử lý đơn chu kỳ là?",
  "opts": [
   "1100 ps",
   "825 ps",
   "900 ps",
   "1050 ps"
  ],
  "a": 0,
  "ex": "Chu kỳ = lệnh dài nhất lw: I-Mem + Mux + Regs + ALU + D-Mem + Mux + Regs = 250 + 25 + 150 + 200 + 300 + 25 + 150 = 1100 ps. 825 ps là lệnh R; 900 ps là bỏ quên Mux và lần ghi Regs.",
  "src": "slide Ch4 (datapath Hình 6); quy ước các đề UIT"
 },
 {
  "id": "c5-001",
  "ch": 5,
  "topic": "Pipeline",
  "q": "Pipeline cải thiện điều gì?",
  "opts": [
   "Giảm tổng thời gian chạy nhiều lệnh, không giảm thời gian của từng lệnh",
   "Giảm thời gian thực thi của từng lệnh",
   "Giảm số lệnh của chương trình",
   "Giảm CPI của từng lệnh xuống dưới 1"
  ],
  "a": 0,
  "ex": "Ví dụ giặt đồ: người A vẫn mất 2 giờ, nhưng 4 người xong sớm hơn nhiều. Pipeline tăng số lệnh hoàn thành mỗi đơn vị thời gian (throughput).",
  "src": "slide Ch5 tr. 7, 14"
 },
 {
  "id": "c5-002",
  "ch": 5,
  "topic": "Pipeline",
  "q": "Các công đoạn: IF 200ps, ID 150ps, EX 250ps, MEM 200ps, WB 100ps. Chu kỳ clock của pipeline 5 tầng là?",
  "opts": [
   "180 ps",
   "900 ps",
   "200 ps",
   "250 ps"
  ],
  "a": 3,
  "ex": "Chu kỳ pipeline phải đủ cho công đoạn dài nhất: 250 ps. 180 ps là trung bình (chỉ đúng khi các tầng bằng nhau); 900 ps là tổng, tức thời gian một lệnh khi không pipeline.",
  "src": "slide Ch5 tr. 13"
 },
 {
  "id": "c5-003",
  "ch": 5,
  "topic": "Pipeline",
  "q": "Trong thực tế, pipeline k tầng tăng tốc bao nhiêu lần so với không pipeline?",
  "opts": [
   "Đúng k lần",
   "Lớn hơn k lần",
   "Nhỏ hơn k lần",
   "Không tăng tốc"
  ],
  "a": 2,
  "ex": "Chỉ khi các tầng dài bằng nhau (lý tưởng) mới đạt đúng k lần. Thực tế chu kỳ lấy theo tầng dài nhất nên tăng tốc nhỏ hơn k (ví dụ slide: 4 < 5).",
  "src": "slide Ch5 tr. 12–13"
 },
 {
  "id": "c5-004",
  "ch": 5,
  "topic": "Xung đột",
  "q": "Hai lệnh cùng truy xuất một tài nguyên phần cứng (ví dụ cùng một bộ nhớ) tại cùng thời điểm là loại xung đột nào?",
  "opts": [
   "Xung đột dữ liệu (data hazard)",
   "Xung đột điều khiển (control hazard)",
   "Tràn số (overflow)",
   "Xung đột cấu trúc (structural hazard)"
  ],
  "a": 3,
  "ex": "Định nghĩa xung đột cấu trúc. Xung đột dữ liệu là lệnh sau cần kết quả lệnh trước chưa xong; xung đột điều khiển xảy ra sau lệnh nhảy.",
  "src": "slide Ch5 tr. 17–19"
 },
 {
  "id": "c5-005",
  "ch": 5,
  "topic": "Xung đột",
  "q": "add $s0, $t0, $t1 rồi ngay sau là sub $t2, $s0, $t3. Không có forwarding thì lệnh sub phải chờ (stall) bao nhiêu chu kỳ?",
  "opts": [
   "1",
   "2",
   "3",
   "0"
  ],
  "a": 1,
  "ex": "Thanh ghi được ghi ở nửa đầu chu kỳ WB và đọc ở nửa sau, nên ID của sub phải trùng WB của add: dịch 2 chu kỳ. 3 là kết quả khi không cho ghi-đọc trong cùng chu kỳ.",
  "src": "slide Ch5 tr. 20–22"
 },
 {
  "id": "c5-006",
  "ch": 5,
  "topic": "Forwarding",
  "q": "Cũng cặp add $s0 … / sub … $s0 … liền nhau nhưng có forwarding ALU-ALU thì phải chờ bao nhiêu chu kỳ?",
  "opts": [
   "0",
   "1",
   "2",
   "3"
  ],
  "a": 0,
  "ex": "Kết quả ALU của add được chuyển thẳng vào đầu vào ALU của sub ở chu kỳ kế tiếp, không cần chờ ghi thanh ghi. Chỉ trường hợp load-use mới còn 1 chu kỳ chờ.",
  "src": "slide Ch5 tr. 25"
 },
 {
  "id": "c5-007",
  "ch": 5,
  "topic": "Forwarding",
  "q": "lw $s0, 20($t1) rồi ngay sau là sub $t2, $s0, $t3. Dù có forwarding, lệnh sub vẫn phải chờ bao nhiêu chu kỳ?",
  "opts": [
   "1",
   "0",
   "2",
   "3"
  ],
  "a": 0,
  "ex": "Dữ liệu của lw chỉ có sau công đoạn MEM, trong khi sub cần nó ở đầu EX; forwarding từ MEM vẫn trễ 1 chu kỳ (load-use). Không forwarding mới là 2.",
  "src": "slide Ch5 tr. 27–29"
 },
 {
  "id": "c5-008",
  "ch": 5,
  "topic": "Pipeline",
  "q": "Pipeline 5 tầng chạy 6 lệnh không có xung đột nào. Tổng số chu kỳ là?",
  "opts": [
   "30",
   "6",
   "10",
   "11"
  ],
  "a": 2,
  "ex": "Lệnh đầu cần 5 chu kỳ, mỗi lệnh sau thêm 1: 5 + (6 − 1) = 10. 30 là không pipeline (6 × 5).",
  "src": "slide Ch5 tr. 11–12"
 },
 {
  "id": "c5-009",
  "ch": 5,
  "topic": "Xung đột điều khiển",
  "q": "Xử lý xung đột điều khiển bằng cách luôn đoán \"không rẽ nhánh\". Nếu đoán sai thì sao?",
  "opts": [
   "Không mất chu kỳ nào",
   "Hủy lệnh đã nạp sai và nạp lại đúng lệnh đích, chậm 2 chu kỳ",
   "Chương trình chạy sai kết quả",
   "Chậm 1 chu kỳ cho mọi lệnh beq"
  ],
  "a": 1,
  "ex": "Đoán sai thì lệnh đang thực thi bị hủy và nạp lại tại PC đích, chậm 2 chu kỳ. Với n lệnh beq, đoán đúng/sai 50-50 thì trung bình chậm 1·n chu kỳ, so với 2·n nếu luôn chờ.",
  "src": "slide Ch5 tr. 35–37"
 },
 {
  "id": "c6-001",
  "ch": 6,
  "topic": "Syscall",
  "q": "Trong MARS, muốn in một số nguyên bằng syscall thì đặt các thanh ghi thế nào?",
  "opts": [
   "$v0 = 1, $a0 = số cần in",
   "$v0 = 4, $a0 = số cần in",
   "$a0 = 1, $v0 = số cần in",
   "$v0 = 5, $a0 = số cần in"
  ],
  "a": 0,
  "ex": "Mã dịch vụ đặt ở $v0, tham số ở $a0. 1 = in số nguyên, 4 = in chuỗi (tham số là địa chỉ), 5 = đọc số nguyên.",
  "src": "MARS Help → Syscalls; Lab 1 CE119"
 },
 {
  "id": "c6-002",
  "ch": 6,
  "topic": "Syscall",
  "q": "Sau syscall đọc số nguyên ($v0 = 5), giá trị vừa nhập nằm ở đâu?",
  "opts": [
   "$v0",
   "$a0",
   "$a1",
   "Bộ nhớ tại địa chỉ trong $a0"
  ],
  "a": 0,
  "ex": "Dịch vụ 5 trả kết quả về $v0. Phải chép ngay sang thanh ghi khác (ví dụ move $s0, $v0) vì syscall kế tiếp sẽ ghi đè $v0.",
  "src": "MARS Help → Syscalls; Lab 1–2 CE119"
 },
 {
  "id": "c6-003",
  "ch": 6,
  "topic": "Syscall",
  "q": "Đọc một chuỗi vào vùng nhớ buffer (khai báo .space 100) bằng syscall 8, cần đặt $a0 và $a1 thế nào?",
  "opts": [
   "$a0 = địa chỉ buffer, $a1 = số ký tự tối đa",
   "$a0 = số ký tự tối đa, $a1 = địa chỉ buffer",
   "$a0 = địa chỉ buffer, $a1 = 0",
   "Chỉ cần $a0 = địa chỉ buffer"
  ],
  "a": 0,
  "ex": "Dịch vụ 8: $a0 là địa chỉ vùng chứa, $a1 là độ dài tối đa. Chuỗi đọc vào có kèm ký tự xuống dòng \\n ở cuối nếu người dùng nhấn Enter, chú ý khi đếm độ dài.",
  "src": "MARS Help → Syscalls; Lab 1 CE119 bài 3.1c"
 },
 {
  "id": "c6-004",
  "ch": 6,
  "topic": "Khai báo dữ liệu",
  "q": "Khác nhau giữa .asciiz và .ascii là gì?",
  "opts": [
   ".asciiz tự thêm byte 0 (null) ở cuối chuỗi",
   ".asciiz lưu mỗi ký tự 2 byte",
   ".ascii tự thêm byte 0 ở cuối chuỗi",
   "Không khác gì nhau"
  ],
  "a": 0,
  "ex": "In chuỗi bằng syscall 4 dừng ở byte 0, nên chuỗi cần in phải khai báo .asciiz. Khai báo .ascii sẽ in tràn sang dữ liệu phía sau.",
  "src": "MARS Help → Directives; Lab 1 CE119"
 },
 {
  "id": "c6-005",
  "ch": 6,
  "topic": "Mảng",
  "q": "array: .word 5, 6, 7, 8 và $s0 chứa địa chỉ array. Lệnh nào nạp phần tử array[2] (giá trị 7)?",
  "opts": [
   "lw $t0, 8($s0)",
   "lw $t0, 2($s0)",
   "lb $t0, 2($s0)",
   "lw $t0, 12($s0)"
  ],
  "a": 0,
  "ex": "Phần tử word thứ i ở địa chỉ nền + 4i. Với mảng .byte (Lab 3, array2) mới dùng lb và offset i.",
  "src": "Lab 3 CE119 (mảng array1/array2)"
 },
 {
  "id": "c6-006",
  "ch": 6,
  "topic": "Thủ tục",
  "q": "Trong thủ tục đệ quy (ví dụ giai thừa), vì sao phải lưu $ra vào ngăn xếp trước khi gọi jal?",
  "opts": [
   "Vì $ra là thanh ghi tạm $t",
   "Vì syscall dùng $ra",
   "Không cần, MARS tự lưu $ra",
   "Vì jal ghi đè $ra, mất địa chỉ quay về của lần gọi hiện tại"
  ],
  "a": 3,
  "ex": "Lab 4: khi thủ tục gọi thủ tục khác, $ra bị ghi đè ngay nên phải lưu cùng các thanh ghi $s, rồi khôi phục trước jr $ra.",
  "src": "Lab 4 CE119 mục 2"
 },
 {
  "id": "c6-007",
  "ch": 6,
  "topic": "Lệnh giả",
  "q": "Lệnh la $a0, msg trong MARS là gì?",
  "opts": [
   "Lệnh giả (pseudo-instruction), được dịch thành lui + ori",
   "Lệnh máy thật thuộc I-format",
   "Lệnh nạp nội dung chuỗi msg vào $a0",
   "Lệnh đọc chuỗi từ bàn phím"
  ],
  "a": 0,
  "ex": "la (load address) nạp địa chỉ nhãn, không nạp nội dung. Địa chỉ 32 bit không vừa trường immediate 16 bit nên MARS tách thành lui (16 bit cao) + ori (16 bit thấp); xem cột Basic trong cửa sổ Execute.",
  "src": "MARS (cửa sổ Execute, cột Basic); Lab 1 CE119"
 },
 {
  "id": "c6-008",
  "ch": 6,
  "topic": "Syscall",
  "q": "Kết thúc chương trình MARS đúng cách bằng syscall nào?",
  "opts": [
   "$v0 = 0",
   "$v0 = 1",
   "$v0 = 10",
   "jr $ra"
  ],
  "a": 2,
  "ex": "Dịch vụ 10 (exit). Thiếu lệnh này, chương trình chạy tiếp xuống mã phía sau (ví dụ thân thủ tục) và cho kết quả lạ; Lab 4 hỏi điều gì xảy ra khi bỏ \"j exit\" là cùng ý này.",
  "src": "MARS Help → Syscalls; Lab 4 CE119"
 }
];
if (typeof module !== 'undefined' && module.exports) module.exports = { QUIZ };
