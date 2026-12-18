"""Tính lại đáp án các câu tính toán trong assets/exams.js (đề lý thuyết IT006).

Chạy: python tools/kiem_dap_an.py   -> in "OK n câu" hoặc dừng ở câu sai.
Mỗi hàm mô phỏng đúng cách slide môn học làm (phần cứng nhân/chia phiên bản 1,
pipeline 5 tầng IF-ID-EX-MEM-WB, thanh ghi ghi nửa đầu / đọc nửa sau chu kỳ).
"""

REG = {n: i for i, n in enumerate(
    "zero at v0 v1 a0 a1 a2 a3 t0 t1 t2 t3 t4 t5 t6 t7 s0 s1 s2 s3 s4 s5 s6 s7 t8 t9 k0 k1 gp sp fp ra".split())}
FUNCT = {"add": 0x20, "addu": 0x21, "sub": 0x22, "subu": 0x23, "and": 0x24, "or": 0x25, "nor": 0x27,
         "slt": 0x2A, "sltu": 0x2B, "sll": 0x00, "srl": 0x02, "sra": 0x03, "jr": 0x08, "mult": 0x18, "div": 0x1A}
OPC = {"lw": 0x23, "sw": 0x2B, "beq": 0x04, "bne": 0x05, "addi": 0x08, "addiu": 0x09, "andi": 0x0C,
       "ori": 0x0D, "slti": 0x0A, "lui": 0x0F, "j": 0x02, "jal": 0x03, "lb": 0x20, "sb": 0x28, "lh": 0x21, "sh": 0x29}
M32 = 0xFFFFFFFF
done = 0


def r(name):
    name = name.strip().lstrip("$")
    return int(name) if name.isdigit() else REG[name]


def enc_r(op, rd, rs, rt, shamt=0):
    return (r(rs) << 21) | (r(rt) << 16) | (r(rd) << 11) | (shamt << 6) | FUNCT[op]


def enc_i(op, rt, rs, imm):
    return (OPC[op] << 26) | (r(rs) << 21) | (r(rt) << 16) | (imm & 0xFFFF)


def dec(word):
    op, rs, rt, rd = word >> 26, (word >> 21) & 31, (word >> 16) & 31, (word >> 11) & 31
    sh, fn, imm = (word >> 6) & 31, word & 63, word & 0xFFFF
    return dict(op=op, rs=rs, rt=rt, rd=rd, shamt=sh, funct=fn, imm=imm, simm=imm - 0x10000 if imm & 0x8000 else imm)


def mul_v1(mcand, mplier, n, k):
    """Phần cứng nhân phiên bản 1: Multiplicand 2n bit dịch trái, Multiplier n bit dịch phải. Trả (Multiplicand, Multiplier, Product) sau vòng k."""
    mask = (1 << 2 * n) - 1
    mc, mp, p = mcand, mplier, 0
    for _ in range(k):
        if mp & 1:
            p = (p + mc) & mask
        mc, mp = (mc << 1) & mask, mp >> 1
    return mc, mp, p


def div_v1(dividend, divisor, n, k):
    """Phần cứng chia phiên bản 1: Divisor 2n bit (n bit cao) dịch phải, Remainder 2n bit, Quotient n bit dịch trái. Trả (Divisor, Remainder, Quotient) sau vòng k (tối đa n+1)."""
    dv, rem, q = divisor << n, dividend, 0
    for _ in range(k):
        rem -= dv
        if rem >= 0:
            q = (q << 1) | 1
        else:
            rem += dv
            q <<= 1
        dv >>= 1
    return dv, rem, q & ((1 << n) - 1)


def sdiv(a, b):
    """div của MIPS: thương làm tròn về 0, số dư cùng dấu số bị chia."""
    q = abs(a) // abs(b) * (1 if (a < 0) == (b < 0) else -1)
    return q, a - q * b


def pipe_cycles(prog, forwarding):
    """Số chu kỳ của pipeline 5 tầng. prog: [(loai, dich, [nguon])]; loai 'lw' | 'sw' | 'alu' | 'beq'.
    Không forwarding: lệnh sau đọc thanh ghi ở ID, được phép cùng chu kỳ với WB của lệnh trước.
    Full forwarding: chỉ dừng 1 chu kỳ khi lệnh ngay sau lw dùng kết quả của lw (load-use)."""
    id_cycle, ready, prev_id = [], {}, 1
    for i, (kind, dst, srcs) in enumerate(prog):
        t = prev_id + 1 if i else 2  # chu kỳ ID nếu không dừng
        for s in srcs:
            if s in ready:
                t = max(t, ready[s])
        id_cycle.append(t)
        prev_id = t
        if dst:
            # chu kỳ sớm nhất lệnh sau được ở ID mà vẫn lấy đúng giá trị
            ready[dst] = t + 3 if not forwarding else (t + 2 if kind == "lw" else t + 1)
    return id_cycle[-1] + 3  # ID -> EX -> MEM -> WB


def eq(name, got, want):
    global done
    assert got == want, f"{name}: tính ra {got!r}, đáp án ghi {want!r}"
    done += 1


# ---------------- HK1 2025-2026 (Đề 110) ----------------
E = "2526-1"
eq(E + " c1", hex(mul_v1(0x16, 0x2B, 6, 4)[2]), "0xf2")
eq(E + " c3", hex(div_v1(43, 12, 6, 3)[1]), "0x2b")
t0, t1, t6, s4 = 0x18, 0x1000000C, 0, 0x20000000
t2 = (t1 + t0) & M32; s2 = t2 | t6; s3 = t6 & s4; s4 = (s3 + s2) & M32
eq(E + " c4", (hex(t2), hex(s4)), ("0x10000024", "0x10000024"))
eq(E + " c8", sdiv(-7, 2), (-3, -1))
eq(E + " c10", hex(enc_r("slt", "s3", "t6", "t7")), "0x1cf982a")
c11 = [("sw", None, ["t2", "t1"]), ("alu", "t2", ["s0", "t1"]), ("alu", "t1", ["s1", "t2"]), ("lw", "t1", ["s2"])]
eq(E + " c11", pipe_cycles(c11, False) * 275, 2750)
eq(E + " c13", hex(0x10010000 + 8), "0x10010008")
d = dec(0x014B8025)
eq(E + " c15 giải mã", (d["op"], d["rs"], d["rt"], d["rd"], d["funct"]), (0, 10, 11, 16, FUNCT["or"]))
eq(E + " c15", hex(0x20252026 | 0x20242025), "0x20252027")
mc, _, p = mul_v1(0b010110, 0b101011, 6, 3)
eq(E + " c16", (format(mc, "012b"), format(p, "012b")), ("000010110000", "000001000010"))
a = 0b11010011 - 256; b = 0b11101000 - 256
eq(E + " c20", (format((a + b) & 0xFF, "08b"), -128 <= a + b <= 127), ("10111011", True))
eq(E + " c21", 250 + 50 + 210 + 170 + 260 + 50 + 210, 1200)   # I-Mem, Mux, Regs, ALU, D-Mem, Mux, Regs
eq(E + " c23", 260 + 50 + 200 + 50 + 150 + 50 + 200, 960)     # I-Mem, Mux, Regs, Mux, ALU, Mux, Regs
c24 = [("lw", "t3", ["s4"]), ("sw", None, ["t3", "t2"]), ("alu", "t3", ["t3", "s0"])]
eq(E + " c24", (pipe_cycles(c24, False), pipe_cycles(c24, True)), (9, 8))
eq(E + " c25", (5 * max(380, 360, 300, 400, 350), 380 + 360 + 300 + 400 + 350), (2000, 1790))
c26 = [("sw", None, ["t2", "s1"]), ("alu", "t2", ["s0", "s1"]), ("alu", "t1", ["s1", "t2"]), ("lw", "t1", ["s2"])]
eq(E + " c26", pipe_cycles(c26, True) * 250, 2000)
d = dec(0xAD090004)
eq(E + " c27 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["sw"], 8, 9, 4))
eq(E + " c27", hex(0x10010000 + 4), "0x10010004")

# ---------------- HK1 2024-2025 (Đề 010) ----------------
E = "2425-1"
eq(E + " c1", format(mul_v1(54, 43, 6, 3)[2], "012b"), "000010100010")
eq(E + " c3", hex(div_v1(0b110101, 0b001011, 6, 6)[1]), "0x9")
eq(E + " c7", hex(0x24 * 0x25), "0x534")
eq(E + " c8", format((0x0A011E24 - 0x000012B4) & M32, "032b"), "00001010000000010000101101110000")
c10 = [("lw", "s1", ["s2"]), ("alu", "s2", ["s3", "s3"]), ("alu", "s1", ["s1", "s2"]), ("sw", None, ["s1", "s2"])]
eq(E + " c10", pipe_cycles(c10, False) * 315, 3780)
d = dec(0x8E08003D)
eq(E + " c11 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["lw"], 16, 8, 0x3D))
eq(E + " c11", hex(0x1001002E + 0x3D), "0x1001006b")
eq(E + " c12", int(8 - 1 == 0), 0)
eq(E + " c14", hex(0x10010000 + 8 + 0), "0x10010008")
d = dec(0x01285024)
eq(E + " c16 giải mã", (d["rs"], d["rt"], d["rd"], d["funct"]), (9, 8, 10, FUNCT["and"]))
eq(E + " c16", hex(0x20252024 & 0x20242025), "0x20242024")
eq(E + " c17", hex(enc_i("slti", "t7", "s5", 321)), "0x2aaf0141")
eq(E + " c18", format(mul_v1(0x16, 0x2B, 6, 4)[0], "012b"), "000101100000")
eq(E + " c22", hex(0x1B23 + 0x2C4), "0x1de7")
eq(E + " c23", 250 + 40 + 150 + 120 + 250 + 40 + 150, 1000)  # lw: I-Mem, Mux, Regs, ALU, D-Mem, Mux, Regs
eq(E + " c25", 250 + 210 + 60 + 160 + 60, 740)                 # beq: I-Mem, Regs, Mux, ALU, Mux (không ghi thanh ghi)
c26 = [("alu", "s1", ["s5", "s3"]), ("sw", None, ["s1", "s2"]), ("lw", "s1", ["s2"]), ("alu", None, []), ("alu", "s5", ["s5", "s1"])]
eq(E + " c26", (pipe_cycles(c26, False), pipe_cycles(c26, True)), (12, 9))
eq(E + " c27", (480 * (5 + 4), (480 + 460 + 400 + 470 + 450) * 5), (4320, 11300))
c28 = [("lw", "s1", ["s2"]), ("alu", "s2", ["s3", "s3"]), ("alu", "s1", ["s1", "s2"]), ("sw", None, ["s1", "s2"])]
eq(E + " c28", pipe_cycles(c28, True) * 260, 2080)

# ---------------- HK2 2023-2024 (Đề 011) ----------------
E = "2324-2"
eq(E + " c2", format(div_v1(53, 11, 6, 6)[1], "012b"), "000000001001")
eq(E + " c3", format(11 << 6, "012b"), "001011000000")
eq(E + " c4", format(mul_v1(0b010110, 0b101011, 6, 5)[0], "012b"), "001011000000")
eq(E + " c5", format(mul_v1(0b010110, 0b101011, 6, 4)[2], "012b"), "000011110010")
eq(E + " c9", hex((0x2149AD3C & 0xFFFF) | (0xFFFF0000 if 0x2149AD3C & 0x8000 else 0)), "0xffffad3c")
eq(E + " c10", hex(sdiv(165, 7)[0]), "0x17")
d = dec(0x02744022)
eq(E + " c12 giải mã", (d["rs"], d["rt"], d["rd"], d["funct"]), (19, 20, 8, FUNCT["sub"]))
eq(E + " c12", hex(0x21 - 0x17), "0xa")
eq(E + " c14", hex(0x12345678 + 0x01123480), "0x13468af8")
d = dec(0xAE880044)  # đề in 0xAE88044 (thiếu 1 chữ số 0)
eq(E + " c15 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["sw"], 20, 8, 0x44))
eq(E + " c15", hex(0x10010004 + 0x44), "0x10010048")
eq(E + " c17", 250 + 210 + 50 + 170 + 50, 730)                  # beq
eq(E + " c18", 200 + 40 + 160 + 180 + 210 + 40 + 160, 990)      # lw
eq(E + " c19", 87600 // 400 - 4, 215)
eq(E + " c20", (280 * 5, 280 + 240 + 200 + 260 + 250), (1400, 1230))
eq(E + " c21", (5 + 6) * 140, 1540)
c22 = [("alu", "s2", ["t2", "t6"]), ("lw", "s1", ["s2"]), ("alu", "s0", ["s1", "s4"]), ("sw", None, ["s2", "s4"])]
eq(E + " c22", pipe_cycles(c22, True) * 170, 1530)
c23 = [("lw", "t2", ["s3"]), ("alu", "t5", ["t2", "s1"]), ("sw", None, ["s1", "t5"])]
eq(E + " c23", pipe_cycles(c23, False) * 120, 1320)
eq(E + " c27", hex(enc_i("lw", "t4", "t0", 4)), "0x8d0c0004")
eq(E + " c28", hex(enc_r("add", "t4", "t2", "t3")), "0x14b6020")
t0 = 0x40040028 - 8; t4 = 5; t1 = 5
t4 = 0x1456 + 1 if t1 == t4 else t4   # bne không nhảy
eq(E + " c29", hex(t4 - 1), "0x1456")  # không có trong 4 phương án
eq(E + " c30", hex(t0 + 4), "0x40040024")

# ---------------- HK1 2023-2024 (Đề 110) ----------------
E = "2324-1"
mc, mp, pr = mul_v1(0b00110, 0b11011, 5, 5)
eq(E + " c2", (format(mc, "010b"), format(pr, "010b")), ("0011000000", "0010100010"))
eq(E + " c5", (hex(9 << 8), hex(46)), ("0x900", "0x2e"))
d = dec(0x8D280010)
eq(E + " c9 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["lw"], 9, 8, 0x10))
eq(E + " c9", hex(0x10010000 + 0x10), "0x10010010")
c10 = [("alu", "t2", ["t1", "t0"]), ("alu", "s2", ["t2", "t6"]), ("alu", "s3", ["t6", "s4"]), ("alu", "s4", ["s3", "s2"])]
eq(E + " c10", hex(0x1000000C + 0x18), "0x10000024")
d = dec(0x8E08002C)
eq(E + " c16 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["lw"], 16, 8, 0x2C))
eq(E + " c16", hex(0x1001002E + 0x2C), "0x1001005a")
d = dec(0x1109FFFF)
eq(E + " c17 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["beq"], 8, 9, -1))
eq(E + " c18", 350 + 220 + 140 + 300, 1010)   # sw: I-Mem, Regs, ALU, D-Mem – không có trong 4 phương án
c19 = [("lw", "t3", ["s4"]), ("sw", None, ["t3", "t2"]), ("alu", "t3", ["t3", "s0"])]
eq(E + " c19", (pipe_cycles(c19, False), pipe_cycles(c19, True)), (9, 8))
eq(E + " c20", 300 + 80 + 230 + 280 + 400 + 80 + 230, 1600)
c21 = [("alu", "s2", ["t1", "t7"]), ("sw", None, ["s1", "s2"]), ("alu", "s4", ["s1", "s3"]), ("lw", "s2", ["s4"])]
eq(E + " c21", pipe_cycles(c21, True) * 160, 1280)
eq(E + " c22", (5 * 400, 380 + 360 + 300 + 400 + 350), (2000, 1790))
eq(E + " c24", hex(mul_v1(55, 13, 8, 3)[2]), "0x113")
c26 = [("sw", None, ["s2", "s2"]), ("alu", "s1", ["s2", "t7"]), ("alu", "s1", ["s4", "s3"]), ("lw", "s2", ["s1"])]
eq(E + " c26", pipe_cycles(c26, False) * 160, 1600)
pc = [0x001000A0 + 4 * i for i in range(5)]
t1 = 0x10010018 - 16; t2 = {0x10010008: 4, 0x1001000C: 5}[t1 + 4]
eq(E + " c27", hex(pc[4] if t2 == 5 else pc[3]), "0x1000b0")  # beq nhảy tới nhan
eq(E + " c28", hex(enc_i("lw", "t2", "t1", 4)), "0x8d2a0004")
eq(E + " c30", hex(0x11EF + 0x1A), "0x1209")

# ---------------- HK1 2022-2023 (Đề 001) ----------------
E = "2223-1"
a, b = 0b10011, 0b11101
sa = lambda v, n: v - (1 << n) if v >> (n - 1) else v
eq(E + " c1", (format((a + b) & 31, "05b"), -16 <= sa(a, 5) + sa(b, 5) <= 15), ("10000", True))
mc, mp, pr = mul_v1(0b101000, 0b010011, 6, 5)
eq(E + " c2", (format(mc, "012b"), format(pr, "012b")), ("010100000000", "001011111000"))
dv, rem, q = div_v1(7, 3, 3, 3)
eq(E + " c3", (format(dv, "06b"), format(rem, "06b")), ("000011", "000001"))
t2 = 0x10000000 + 0x1C; s2 = t2 & 0xFFFFFFFF; s3 = 0 | t2; s4 = (t2 + t2) & M32
eq(E + " c6", (hex(t2), hex(s4)), ("0x1000001c", "0x20000038"))
eq(E + " c11", hex(0x2149AB9C & 0xFFFF), "0xab9c")
d = dec(0x02328020)
eq(E + " c13 giải mã", (d["op"], d["rs"], d["rt"], d["rd"], d["funct"]), (0, 17, 18, 16, FUNCT["add"]))
eq(E + " c13", hex(0x00002023 + 0xABCD0000), "0xabcd2023")
d = dec(0x8E2BFFF4)
eq(E + " c14 giải mã", (d["op"], d["rs"], d["rt"]), (OPC["lw"], 17, 11))
eq(E + " c16", 360 + 60 + 250 + 60 + 180 + 60 + 250, 1220)
eq(E + " c17", 500 + 100 + 220 + 180 + 1000 + 100 + 220, 2320)
c18 = [("lw", "t3", ["s4"]), ("alu", "t2", ["t3", "s0"]), ("sw", None, ["s1", "t2"])]
eq(E + " c18", (pipe_cycles(c18, False), pipe_cycles(c18, True)), (11, 8))
eq(E + " c19", (5 * 600, 350 + 300 + 300 + 600 + 150), (3000, 1700))
c22 = [("alu", "s2", ["t1", "t7"]), ("lw", "s1", ["s2"]), ("alu", "s4", ["s5", "s3"]), ("alu", "s2", ["s1", "s3"])]
eq(E + " c22", pipe_cycles(c22, True) * 150, 1200)
c23 = [("alu", "s2", ["t1", "t7"]), ("lw", "s1", ["t2"]), ("alu", "s4", ["s5", "s3"]), ("alu", "s2", ["s1", "s3"])]
eq(E + " c23", pipe_cycles(c23, False) * 140, 1260)
eq(E + " c23 nếu đọc nhầm 32($s2)", pipe_cycles(c22, False) * 140, 1540)
eq(E + " c27", hex(enc_i("sw", "t4", "s2", 16)), "0xae4c0010")
eq(E + " c28", hex(0x5678 << 2), "0x159e0")
eq(E + " c29", hex(0x1001005C + 4 + 16), "0x10010070")

# ---------------- HK2 2021-2022 (Đề 010) ----------------
E = "2122-2"


def tran(a, b, n):
    """Cộng hai chuỗi bit bù 2 n bit: trả (kết quả n bit, có tràn không)."""
    x, y = int(a, 2), int(b, 2)
    cn1 = ((x & ((1 << n - 1) - 1)) + (y & ((1 << n - 1) - 1))) >> (n - 1)  # nhớ vào bit dấu
    cn = (x + y) >> n
    return format((x + y) & ((1 << n) - 1), f"0{n}b"), bool(cn1 ^ cn)


eq(E + " c3", [tran(a, b, 5)[1] for a, b in [("00111", "01001"), ("10101", "01010"), ("00111", "01010"), ("10000", "10111")]],
   [True, False, True, True])  # chỉ A khớp lời phát biểu
dv, rem, q = div_v1(0x28, 0x13, 6, 7)
eq(E + " c4", (oct(q), oct(rem), oct(dv)), ("0o2", "0o2", "0o11"))
mc, _, p = mul_v1(20, 9, 6, 3)  # nhân trị tuyệt đối: |101100| = 20, |110111| = 9
eq(E + " c6", (format(mc, "012b"), format(p, "012b")), ("000010100000", "000000010100"))
eq(E + " c10", (max(520, 320, 370, 500, 220), 520 + 320 + 370 + 500 + 220), (520, 1930))
eq(E + " c13", hex((0x2149ab9c & 0xFFFF) | 0xFFFF0000), "0xffffab9c")
d = dec(0x02954824)
eq(E + " c15", (d["rs"], d["rt"], d["funct"], hex(0x20212022 & 0x0000abcd)), (REG["s4"], REG["s5"], FUNCT["and"], "0x2000"))
eq(E + " c16", hex(dec(0x8e2bfff4)["simm"] & M32), "0xfffffff4")
IM, ADD, MUX, ALU, REGS, DM = 560, 170, 90, 170, 240, 610
eq(E + " c17", IM + REGS + MUX + ALU + MUX, 1150)
eq(E + " c18", IM + MUX + REGS + MUX + ALU + MUX + REGS, 1480)
c19 = [("lw", "s1", ["s6"]), ("alu", "t1", ["t2", "s2"]), ("sw", None, ["s1", "t2"]), ("alu", "s1", ["t2", "t1"])]
eq(E + " c19", (pipe_cycles(c19, False), pipe_cycles(c19, True)), (9, 8))
c23 = [("alu", "s3", ["t0", "t7"]), ("lw", "s1", ["s3"]), ("alu", "s1", ["s1", "s3"]), ("alu", "s2", ["s1", "s3"])]
eq(E + " c23", pipe_cycles(c23, True) * 140, 1260)
eq(E + " c24", pipe_cycles(c23, False) * 140, 1960)
s0 = 0x10010038 + 8
mem = {0x10010044: 0x12345678, 0x10010048: 0x85674321, 0x1001004C: 0x23456789}
t2 = mem[s0 + 8]
eq(E + " c27", hex(enc_r("srl", "t3", "zero", "t2", 2)), "0xa5882")
eq(E + " c28", hex(t2), "0x85674321")
eq(E + " c29", hex(t2 >> 2), "0x2159d0c8")


def alu_control(aluop, funct):
    """Mạch ALU control theo bảng sự thật slide Ch4 (chỉ xét F3..F0)."""
    a1, a0 = aluop >> 1, aluop & 1
    f = [(funct >> i) & 1 for i in range(6)]
    op2 = a0 | (a1 & f[1])
    op1 = (1 - a1) | (1 - f[2])
    op0 = a1 & (f[3] | f[0])
    return f"0{op2}{op1}{op0}"


eq(E + " c30 (kiểm mạch)", [alu_control(2, FUNCT[x]) for x in ["add", "sub", "and", "or", "slt"]], ["0010", "0110", "0000", "0001", "0111"])
eq(E + " c30", alu_control(2, FUNCT["srl"]), "0110")

# ---------------- HK1 2018-2019 ----------------
E = "1819-1"
dv, rem, q = div_v1(8, 3, 4, 2)
eq(E + " c1 (không phương án nào khớp)", (format(q, "04b"), format(rem, "08b")), ("0000", "00001000"))
eq(E + " c18", 400 + 30 + 200 + 30 + 120 + 30 + 200, 1010)  # or, quy ước như câu 16
eq(E + " c19", 400 + 30 + 200 + 120 + 350 + 30 + 200, 1330)  # lw
eq(E + " c19 (tính cả 3 Mux, phương án D)", 400 + 30 + 200 + 30 + 120 + 350 + 30 + 200, 1360)
eq(E + " c22", (20 + 10, 40 + 20), (30, 60))
c23 = [("alu", "1", ["5", "3"]), ("sw", None, ["1", "2"]), ("lw", "1", ["2"]), ("alu", "5", ["5", "1"]), ("sw", None, ["1", "2"])]
eq(E + " c23 nop", pipe_cycles(c23, False) - (5 + 4), 4)
tl = [("alu", "s1", ["s2", "t1"]), ("lw", "s2", ["s1"]), ("sw", None, ["s1", "s2"]), ("alu", "s2", ["s2", "s1"])]
eq(E + " TL a,b", (pipe_cycles(tl, False), pipe_cycles(tl, True)), (12, 9))
eq(E + " TL c", hex(enc_i("lw", "s2", "s1", 0)), "0x8e320000")

# ---------------- HK2 2018-2019 ----------------
E = "1819-2"
eq(E + " c1", format((0b0101 + 0b1110) & 0xF, "04b"), "0011")
eq(E + " c2", format(-12 & 0x1F, "05b"), "10100")
eq(E + " c3", [tran(a, b, 5)[1] for a, b in [("01100", "10110"), ("00110", "10010"), ("01111", "01000"), ("10001", "00110")]], [False, False, True, False])
eq(E + " c4", (f"0x{15:08X}", f"0x{20:016X}"), ("0x0000000F", "0x0000000000000014"))
dv, rem, q = div_v1(0o50, 0o23, 6, 7)
eq(E + " c5 (bát phân)", (oct(q), oct(dv), oct(rem)), ("0o2", "0o11", "0o2"))
eq(E + " c8 GHz", 1000 / (8 + 6 + 8 + 14 + 4), 25.0)
eq(E + " c9 (không phương án nào khớp)", 5 * max(7, 8, 15, 10, 8), 75)
eq(E + " c10", (5 + 160 - 1) * max(7, 6, 7, 10, 5), 1640)
tl1 = [("lw", "s1", ["s2"]), ("alu", "s2", ["t3", "t3"]), ("alu", "s1", ["s1", "s2"]), ("sw", None, ["s1", "s2"])]
eq(E + " TL1 a,b", (pipe_cycles(tl1, False), pipe_cycles(tl1, True)), (12, 8))
t0 = (0x10010000 - 4) & 0xFFFFFFFF
eq(E + " TL2 t0", hex(t0), "0x1000fffc")
eq(E + " TL2 mã lw", hex(enc_i("lw", "s0", "t0", 4)), "0x8d100004")
eq(E + " TL2 ALU", hex(t0 + 4), "0x10010000")

# ---------------- HK1 2019-2020 ----------------
E = "1920-1"
d = dec(0x2149FF90)
eq(E + " c3 giải mã", (d["op"], d["rs"], d["rt"], d["simm"]), (OPC["addi"], 10, 9, -112))
eq(E + " c3 Zero", int(((0x0000000C + d["simm"]) & 0xFFFFFFFF) == 0), 0)
dv, rem, q = div_v1(27, 7, 6, 2)
eq(E + " c4", format(dv, "012b"), "000001110000")
eq(E + " c10 (tính cả 3 Mux)", 350 + 40 + 220 + 40 + 140 + 300 + 40 + 220, 1350)
d = dec(0x2149FF9C)
eq(E + " c11", hex(d["simm"] & 0xFFFFFFFF), "0xffffff9c")
eq(E + " c12 rs", d["rs"], 10)
c16 = [("lw", "s1", ["s6"]), ("alu", "t1", ["t1", "s2"]), ("sw", None, ["s6", "t1"])]
eq(E + " c16", (pipe_cycles(c16, False), pipe_cycles(c16, True)), (9, 7))
eq(E + " c17", (max(320, 420, 350, 510, 120), 320 + 420 + 350 + 510 + 120), (510, 1720))
c22 = [("alu", "s1", ["s3", "s3"]), ("alu", "s2", ["s1", "s3"])]
eq(E + " c22, c23", (pipe_cycles(c22, True) * 110, pipe_cycles(c22, False) * 110), (660, 880))
s0 = 0x10010020 + 8
eq(E + " c27-28 lw", hex(s0 + 8), "0x10010030")
eq(E + " c27", hex(enc_i("beq", "t3", "t2", (0x00400010 - 0x0040000C) // 4)), "0x114b0001")
eq(E + " c29", 0x15 - 0x15, 0)
eq(E + " c30", alu_control(0b01, 0), "0110")

print(f"OK {done} câu")
