/* TỰ SINH bởi tools/chay-mips.mjs từ tools/mips/*.asm – đừng sửa tay. Code đã chạy thật trên MARS 4.5 với các test kèm theo. */
var MIPS = {
 "io1": {
  "code": "# Nhap a, b; in tong, hieu, tich, thuong, du\n.data\nsTong:  .asciiz \"Tong: \"\nsHieu:  .asciiz \"\\nHieu: \"\nsTich:  .asciiz \"\\nTich: \"\nsThuong: .asciiz \"\\nThuong: \"\nsDu:    .asciiz \"\\nDu: \"\nsLoi:   .asciiz \"\\nKhong chia duoc\"\n.text\nmain:\n    li $v0, 5              # doc a\n    syscall\n    move $s0, $v0\n    li $v0, 5              # doc b\n    syscall\n    move $s1, $v0\n\n    la $a0, sTong          # tong\n    li $v0, 4\n    syscall\n    add $a0, $s0, $s1\n    li $v0, 1\n    syscall\n\n    la $a0, sHieu          # hieu\n    li $v0, 4\n    syscall\n    sub $a0, $s0, $s1\n    li $v0, 1\n    syscall\n\n    la $a0, sTich          # tich (lay 32 bit thap)\n    li $v0, 4\n    syscall\n    mul $a0, $s0, $s1\n    li $v0, 1\n    syscall\n\n    beq $s1, $zero, chia0  # b = 0 thi khong chia\n    div $s0, $s1\n    la $a0, sThuong\n    li $v0, 4\n    syscall\n    mflo $a0\n    li $v0, 1\n    syscall\n    la $a0, sDu\n    li $v0, 4\n    syscall\n    mfhi $a0\n    li $v0, 1\n    syscall\n    j exit\nchia0:\n    la $a0, sLoi\n    li $v0, 4\n    syscall\nexit:\n    li $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "7\n2",
    "out": "Tong: 9\nHieu: 5\nTich: 14\nThuong: 3\nDu: 1"
   },
   {
    "in": "-7\n2",
    "out": "Tong: -5\nHieu: -9\nTich: -14\nThuong: -3\nDu: -1"
   },
   {
    "in": "5\n0",
    "out": "Tong: 5\nHieu: 5\nTich: 0\nKhong chia duoc"
   }
  ]
 },
 "io2": {
  "code": "# Nhap mot chuoi (toi da 100 ky tu), in lai chuoi va do dai (khong tinh '\\n')\n.data\nbuf:   .space 101\nsNhap: .asciiz \"Ban da nhap: \"\nsDai:  .asciiz \"Do dai: \"\n.text\nmain:\n    li   $v0, 8             # doc chuoi\n    la   $a0, buf\n    li   $a1, 101\n    syscall\n\n    li   $v0, 4\n    la   $a0, sNhap\n    syscall\n    la   $a0, buf           # chuoi da co '\\n' o cuoi (neu con cho)\n    syscall\n\n    la   $t0, buf           # con tro chay tren chuoi\n    li   $t1, 0             # dem\n    li   $t3, 10            # ma ASCII cua '\\n'\ndem:\n    lb   $t2, 0($t0)\n    beq  $t2, $zero, xong   # gap '\\0'\n    beq  $t2, $t3, xong     # gap '\\n'\n    addi $t1, $t1, 1\n    addi $t0, $t0, 1\n    j    dem\nxong:\n    li   $v0, 4\n    la   $a0, sDai\n    syscall\n    li   $v0, 1\n    move $a0, $t1\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "Truong Dai hoc Cong nghe Thong tin",
    "out": "Ban da nhap: Truong Dai hoc Cong nghe Thong tin\nDo dai: 34"
   },
   {
    "in": "a b",
    "out": "Ban da nhap: a b\nDo dai: 3"
   }
  ]
 },
 "io3": {
  "code": "# Nhap 1 ky tu: in ky tu lien truoc, lien sau va loai ky tu\n.data\nsTruoc:  .asciiz \"Truoc: \"\nsSau:    .asciiz \"\\nSau: \"\nsSo:     .asciiz \"\\nLoai: so\"\nsThuong: .asciiz \"\\nLoai: chu thuong\"\nsHoa:    .asciiz \"\\nLoai: chu hoa\"\nsLoi:    .asciiz \"\\ninvalid type\"\n.text\nmain:\n    li   $v0, 12            # doc 1 ky tu\n    syscall\n    move $s0, $v0\n\n    li   $v0, 4\n    la   $a0, sTruoc\n    syscall\n    li   $v0, 11            # in ky tu\n    addi $a0, $s0, -1\n    syscall\n    li   $v0, 4\n    la   $a0, sSau\n    syscall\n    li   $v0, 11\n    addi $a0, $s0, 1\n    syscall\n\n    slti $t0, $s0, 48       # < '0'\n    bne  $t0, $zero, khac\n    slti $t0, $s0, 58       # <= '9'\n    bne  $t0, $zero, laSo\n    slti $t0, $s0, 65       # < 'A'\n    bne  $t0, $zero, khac\n    slti $t0, $s0, 91       # <= 'Z'\n    bne  $t0, $zero, laHoa\n    slti $t0, $s0, 97       # < 'a'\n    bne  $t0, $zero, khac\n    slti $t0, $s0, 123      # <= 'z'\n    bne  $t0, $zero, laThuong\nkhac:\n    la   $a0, sLoi\n    j    inLoai\nlaSo:\n    la   $a0, sSo\n    j    inLoai\nlaHoa:\n    la   $a0, sHoa\n    j    inLoai\nlaThuong:\n    la   $a0, sThuong\ninLoai:\n    li   $v0, 4\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "b",
    "out": "Truoc: a\nSau: c\nLoai: chu thuong"
   },
   {
    "in": "Z",
    "out": "Truoc: Y\nSau: [\nLoai: chu hoa"
   },
   {
    "in": "5",
    "out": "Truoc: 4\nSau: 6\nLoai: so"
   },
   {
    "in": "#",
    "out": "Truoc: \"\nSau: $\ninvalid type"
   }
  ]
 },
 "io4": {
  "code": "# Nhap so giay n >= 0, doi ra gio, phut, giay\n.data\nsGio:  .asciiz \"Gio: \"\nsPhut: .asciiz \"\\nPhut: \"\nsGiay: .asciiz \"\\nGiay: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $t0, $v0\n    li   $t1, 3600\n    div  $t0, $t1\n    mflo $s0                # gio\n    mfhi $t2                # so giay con lai\n    li   $t1, 60\n    div  $t2, $t1\n    mflo $s1                # phut\n    mfhi $s2                # giay\n\n    li   $v0, 4\n    la   $a0, sGio\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    la   $a0, sPhut\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 4\n    la   $a0, sGiay\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "3725",
    "out": "Gio: 1\nPhut: 2\nGiay: 5"
   },
   {
    "in": "59",
    "out": "Gio: 0\nPhut: 0\nGiay: 59"
   },
   {
    "in": "86399",
    "out": "Gio: 23\nPhut: 59\nGiay: 59"
   }
  ]
 },
 "io5": {
  "code": "# Nhap 1 ky tu; neu la chu thuong thi in chu hoa tuong ung\n.data\nsHoa: .asciiz \"Chu hoa: \"\nsLoi: .asciiz \"Khong phai chu thuong\"\n.text\nmain:\n    li   $v0, 12\n    syscall\n    move $s0, $v0\n    slti $t0, $s0, 97       # < 'a'\n    bne  $t0, $zero, loi\n    slti $t0, $s0, 123      # > 'z'\n    beq  $t0, $zero, loi\n    li   $v0, 4\n    la   $a0, sHoa\n    syscall\n    li   $v0, 11\n    addi $a0, $s0, -32      # 'a' - 'A' = 32\n    syscall\n    j    exit\nloi:\n    li   $v0, 4\n    la   $a0, sLoi\n    syscall\nexit:\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "q",
    "out": "Chu hoa: Q"
   },
   {
    "in": "a",
    "out": "Chu hoa: A"
   },
   {
    "in": "z",
    "out": "Chu hoa: Z"
   },
   {
    "in": "G",
    "out": "Khong phai chu thuong"
   },
   {
    "in": "{",
    "out": "Khong phai chu thuong"
   }
  ]
 },
 "lap1": {
  "code": "# Nhap N, tinh Sum = 1 + 2 + ... + N (N <= 0 thi Sum = 0)\n# i -> $s0, N -> $s1, Sum -> $s2 (giong Lab 2)\n.data\nsKq: .asciiz \"Sum = \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s1, $v0           # N\n    li   $s2, 0             # Sum = 0\n    li   $s0, 1             # i = 1\nlap:\n    slt  $t0, $s1, $s0      # N < i ?\n    bne  $t0, $zero, het    # i > N thi thoat\n    add  $s2, $s2, $s0      # Sum = Sum + i\n    addi $s0, $s0, 1        # ++i\n    j    lap\nhet:\n    li   $v0, 4\n    la   $a0, sKq\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "10",
    "out": "Sum = 55"
   },
   {
    "in": "1",
    "out": "Sum = 1"
   },
   {
    "in": "0",
    "out": "Sum = 0"
   },
   {
    "in": "-3",
    "out": "Sum = 0"
   }
  ]
 },
 "lap3": {
  "code": "# Nhap n >= 0, kiem tra n co phai so nguyen to khong\n.data\nsLa:    .asciiz \" la so nguyen to\"\nsKhong: .asciiz \" khong la so nguyen to\"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # n\n    slti $t0, $s0, 2        # n < 2 -> khong\n    bne  $t0, $zero, khong\n    li   $s1, 2             # d = 2\nlap:\n    mul  $t1, $s1, $s1      # d*d\n    slt  $t0, $s0, $t1      # n < d*d -> het uoc can thu\n    bne  $t0, $zero, la\n    div  $s0, $s1\n    mfhi $t2                # n % d\n    beq  $t2, $zero, khong\n    addi $s1, $s1, 1\n    j    lap\nla:\n    la   $s2, sLa\n    j    in\nkhong:\n    la   $s2, sKhong\nin:\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    move $a0, $s2\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "1",
    "out": "1 khong la so nguyen to"
   },
   {
    "in": "2",
    "out": "2 la so nguyen to"
   },
   {
    "in": "9",
    "out": "9 khong la so nguyen to"
   },
   {
    "in": "49",
    "out": "49 khong la so nguyen to"
   },
   {
    "in": "97",
    "out": "97 la so nguyen to"
   }
  ]
 },
 "lap4": {
  "code": "# Nhap a, b > 0; tim UCLN (thuat toan Euclid) va BCNN = a / UCLN * b\n.data\nsUc: .asciiz \"UCLN: \"\nsBc: .asciiz \"\\nBCNN: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # a\n    li   $v0, 5\n    syscall\n    move $s1, $v0           # b\n    move $t0, $s0           # x = a\n    move $t1, $s1           # y = b\neuclid:\n    beq  $t1, $zero, xong   # while (y != 0)\n    div  $t0, $t1\n    mfhi $t2                # r = x % y\n    move $t0, $t1           # x = y\n    move $t1, $t2           # y = r\n    j    euclid\nxong:\n    move $s2, $t0           # UCLN\n    div  $s0, $s2\n    mflo $t3                # a / UCLN\n    mul  $s3, $t3, $s1      # BCNN\n    li   $v0, 4\n    la   $a0, sUc\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 4\n    la   $a0, sBc\n    syscall\n    li   $v0, 1\n    move $a0, $s3\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "12\n18",
    "out": "UCLN: 6\nBCNN: 36"
   },
   {
    "in": "7\n5",
    "out": "UCLN: 1\nBCNN: 35"
   },
   {
    "in": "10\n10",
    "out": "UCLN: 10\nBCNN: 10"
   },
   {
    "in": "1\n9",
    "out": "UCLN: 1\nBCNN: 9"
   }
  ]
 },
 "lap5": {
  "code": "# Nhap chuoi, dem so chu hoa, chu thuong, chu so\n.data\nbuf:  .space 101\nsHoa: .asciiz \"Chu hoa: \"\nsTh:  .asciiz \"\\nChu thuong: \"\nsSo:  .asciiz \"\\nChu so: \"\n.text\nmain:\n    li   $v0, 8\n    la   $a0, buf\n    li   $a1, 101\n    syscall\n    li   $s0, 0             # hoa\n    li   $s1, 0             # thuong\n    li   $s2, 0             # so\n    la   $t0, buf\nlap:\n    lb   $t1, 0($t0)\n    beq  $t1, $zero, het\n    slti $t2, $t1, 48       # < '0'\n    bne  $t2, $zero, tiep\n    slti $t2, $t1, 58       # <= '9'\n    bne  $t2, $zero, laSo\n    slti $t2, $t1, 65\n    bne  $t2, $zero, tiep\n    slti $t2, $t1, 91       # 'A'..'Z'\n    bne  $t2, $zero, laHoa\n    slti $t2, $t1, 97\n    bne  $t2, $zero, tiep\n    slti $t2, $t1, 123      # 'a'..'z'\n    bne  $t2, $zero, laTh\n    j    tiep\nlaSo:\n    addi $s2, $s2, 1\n    j    tiep\nlaHoa:\n    addi $s0, $s0, 1\n    j    tiep\nlaTh:\n    addi $s1, $s1, 1\ntiep:\n    addi $t0, $t0, 1\n    j    lap\nhet:\n    li   $v0, 4\n    la   $a0, sHoa\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    la   $a0, sTh\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 4\n    la   $a0, sSo\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "Hello World 2026",
    "out": "Chu hoa: 2\nChu thuong: 8\nChu so: 4"
   },
   {
    "in": "UIT-CE119",
    "out": "Chu hoa: 5\nChu thuong: 0\nChu so: 3"
   },
   {
    "in": "abc",
    "out": "Chu hoa: 0\nChu thuong: 3\nChu so: 0"
   }
  ]
 },
 "lap6": {
  "code": "# Nhap n >= 0: in tong cac chu so va so dao nguoc\n.data\nsTong: .asciiz \"Tong chu so: \"\nsDao:  .asciiz \"\\nSo dao nguoc: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $t0, $v0           # n\n    li   $s0, 0             # tong\n    li   $s1, 0             # so dao\n    li   $t9, 10\nlap:\n    beq  $t0, $zero, het    # while (n > 0)\n    div  $t0, $t9\n    mfhi $t1                # chu so cuoi\n    mflo $t0                # n = n / 10\n    add  $s0, $s0, $t1\n    mul  $s1, $s1, $t9\n    add  $s1, $s1, $t1      # dao = dao*10 + chu so\n    j    lap\nhet:\n    li   $v0, 4\n    la   $a0, sTong\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    la   $a0, sDao\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "1230",
    "out": "Tong chu so: 6\nSo dao nguoc: 321"
   },
   {
    "in": "7",
    "out": "Tong chu so: 7\nSo dao nguoc: 7"
   },
   {
    "in": "0",
    "out": "Tong chu so: 0\nSo dao nguoc: 0"
   },
   {
    "in": "90817",
    "out": "Tong chu so: 25\nSo dao nguoc: 71809"
   }
  ]
 },
 "lap7": {
  "code": "# Nhap n, in bang cuu chuong n (n x 1 ... n x 9), moi dong mot phep nhan\n.data\nsX:  .asciiz \" x \"\nsB:  .asciiz \" = \"\nsNl: .asciiz \"\\n\"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # n\n    li   $s1, 1             # i\nlap:\n    slti $t0, $s1, 10       # i <= 9\n    beq  $t0, $zero, het\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    la   $a0, sX\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 4\n    la   $a0, sB\n    syscall\n    li   $v0, 1\n    mul  $a0, $s0, $s1\n    syscall\n    li   $v0, 4\n    la   $a0, sNl\n    syscall\n    addi $s1, $s1, 1\n    j    lap\nhet:\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "7",
    "out": "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63"
   },
   {
    "in": "-2",
    "out": "-2 x 1 = -2\n-2 x 2 = -4\n-2 x 3 = -6\n-2 x 4 = -8\n-2 x 5 = -10\n-2 x 6 = -12\n-2 x 7 = -14\n-2 x 8 = -16\n-2 x 9 = -18"
   }
  ]
 },
 "mang1": {
  "code": "# Nhap n (1..100) va n so nguyen; dung con tro in Max, Min, Tong\n.data\n.align 2\nA:    .space 400\nsMax: .asciiz \"Max: \"\nsMin: .asciiz \"\\nMin: \"\nsTong: .asciiz \"\\nTong: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # n\n    la   $t0, A             # con tro p = A\n    sll  $t1, $s0, 2\n    add  $s1, $t0, $t1      # end = A + 4n\nnhap:\n    beq  $t0, $s1, xuly\n    li   $v0, 5\n    syscall\n    sw   $v0, 0($t0)        # *p = so vua nhap\n    addi $t0, $t0, 4        # p++\n    j    nhap\nxuly:\n    la   $t0, A\n    lw   $s2, 0($t0)        # max = A[0]\n    move $s3, $s2           # min = A[0]\n    li   $s4, 0             # tong\nduyet:\n    beq  $t0, $s1, in\n    lw   $t2, 0($t0)\n    add  $s4, $s4, $t2\n    slt  $t3, $s2, $t2      # max < x ?\n    beq  $t3, $zero, kmin\n    move $s2, $t2\nkmin:\n    slt  $t3, $t2, $s3      # x < min ?\n    beq  $t3, $zero, tiep\n    move $s3, $t2\ntiep:\n    addi $t0, $t0, 4\n    j    duyet\nin:\n    li   $v0, 4\n    la   $a0, sMax\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 4\n    la   $a0, sMin\n    syscall\n    li   $v0, 1\n    move $a0, $s3\n    syscall\n    li   $v0, 4\n    la   $a0, sTong\n    syscall\n    li   $v0, 1\n    move $a0, $s4\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "5\n3\n-2\n9\n0\n9",
    "out": "Max: 9\nMin: -2\nTong: 19"
   },
   {
    "in": "1\n-5",
    "out": "Max: -5\nMin: -5\nTong: -5"
   },
   {
    "in": "4\n-1\n-8\n-3\n-8",
    "out": "Max: -1\nMin: -8\nTong: -20"
   }
  ]
 },
 "mang2": {
  "code": "# Nhap n va n so nguyen; dem so phan tu chan, tinh tong cac phan tu am (dung con tro)\n.data\n.align 2\nA:     .space 400\nsChan: .asciiz \"So phan tu chan: \"\nsAm:   .asciiz \"\\nTong phan tu am: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0\n    la   $t0, A\n    sll  $t1, $s0, 2\n    add  $s1, $t0, $t1      # end\nnhap:\n    beq  $t0, $s1, xuly\n    li   $v0, 5\n    syscall\n    sw   $v0, 0($t0)\n    addi $t0, $t0, 4\n    j    nhap\nxuly:\n    la   $t0, A\n    li   $s2, 0             # dem chan\n    li   $s3, 0             # tong am\nduyet:\n    beq  $t0, $s1, in\n    lw   $t2, 0($t0)\n    andi $t3, $t2, 1        # bit 0 = 0 la so chan (dung ca voi so am bu 2)\n    bne  $t3, $zero, kam\n    addi $s2, $s2, 1\nkam:\n    slt  $t3, $t2, $zero\n    beq  $t3, $zero, tiep\n    add  $s3, $s3, $t2\ntiep:\n    addi $t0, $t0, 4\n    j    duyet\nin:\n    li   $v0, 4\n    la   $a0, sChan\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    li   $v0, 4\n    la   $a0, sAm\n    syscall\n    li   $v0, 1\n    move $a0, $s3\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "6\n4\n-3\n0\n7\n-8\n5",
    "out": "So phan tu chan: 3\nTong phan tu am: -11"
   },
   {
    "in": "3\n1\n3\n5",
    "out": "So phan tu chan: 0\nTong phan tu am: 0"
   }
  ]
 },
 "mang3": {
  "code": "# Nhap n va n so nguyen, sap xep tang dan (bubble sort), in cach nhau dau cach\n.data\n.align 2\nA:   .space 400\nsSp: .asciiz \" \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # n\n    la   $s1, A\n    li   $t0, 0\nnhap:\n    beq  $t0, $s0, sort\n    li   $v0, 5\n    syscall\n    sll  $t1, $t0, 2\n    add  $t1, $s1, $t1\n    sw   $v0, 0($t1)        # A[i] = x\n    addi $t0, $t0, 1\n    j    nhap\nsort:\n    addi $s2, $s0, -1       # so luot = n - 1\nngoai:\n    blez $s2, in            # het luot\n    move $t0, $s1           # p = A\n    sll  $t1, $s2, 2\n    add  $t1, $s1, $t1      # p dung o A + 4*luot\ntrong:\n    beq  $t0, $t1, hetluot\n    lw   $t2, 0($t0)\n    lw   $t3, 4($t0)\n    slt  $t4, $t3, $t2      # A[j+1] < A[j] ?\n    beq  $t4, $zero, kdoi\n    sw   $t3, 0($t0)        # doi cho\n    sw   $t2, 4($t0)\nkdoi:\n    addi $t0, $t0, 4\n    j    trong\nhetluot:\n    addi $s2, $s2, -1\n    j    ngoai\nin:\n    li   $t0, 0\ninlap:\n    beq  $t0, $s0, exit\n    sll  $t1, $t0, 2\n    add  $t1, $s1, $t1\n    lw   $a0, 0($t1)\n    li   $v0, 1\n    syscall\n    li   $v0, 4\n    la   $a0, sSp\n    syscall\n    addi $t0, $t0, 1\n    j    inlap\nexit:\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "5\n4\n-1\n7\n0\n-1",
    "out": "-1 -1 0 4 7"
   },
   {
    "in": "1\n3",
    "out": "3"
   },
   {
    "in": "4\n9\n8\n7\n6",
    "out": "6 7 8 9"
   }
  ]
 },
 "mang4": {
  "code": "# Nhap n, n so nguyen, roi nhap x; in chi so dau tien (tinh tu 0) co gia tri x, khong co thi in -1\n.data\n.align 2\nA:   .space 400\nsVt: .asciiz \"Vi tri: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0\n    la   $t0, A\n    sll  $t1, $s0, 2\n    add  $s1, $t0, $t1      # end\nnhap:\n    beq  $t0, $s1, nhapx\n    li   $v0, 5\n    syscall\n    sw   $v0, 0($t0)\n    addi $t0, $t0, 4\n    j    nhap\nnhapx:\n    li   $v0, 5\n    syscall\n    move $s2, $v0           # x\n    la   $t0, A\n    li   $s3, 0             # i\ntim:\n    beq  $t0, $s1, khongco\n    lw   $t2, 0($t0)\n    beq  $t2, $s2, in\n    addi $t0, $t0, 4\n    addi $s3, $s3, 1\n    j    tim\nkhongco:\n    li   $s3, -1\nin:\n    li   $v0, 4\n    la   $a0, sVt\n    syscall\n    li   $v0, 1\n    move $a0, $s3\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "4\n5\n8\n5\n1\n5",
    "out": "Vi tri: 0"
   },
   {
    "in": "4\n5\n8\n5\n1\n1",
    "out": "Vi tri: 3"
   },
   {
    "in": "3\n1\n2\n3\n9",
    "out": "Vi tri: -1"
   }
  ]
 },
 "mang5": {
  "code": "# Lab 3: nguoi dung nhap mang thu may (1 hoac 2) va chi so, in phan tu tuong ung\n.data\narray1: .word 5, 6, 7, 8, 1, 2, 3, 9, 10, 4\nsize1:  .word 10\narray2: .byte 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16\nsize2:  .word 16\nsPt:    .asciiz \"Phan tu: \"\nsLoi:   .asciiz \"Chi so khong hop le\"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # mang thu may\n    li   $v0, 5\n    syscall\n    move $s1, $v0           # chi so i\n    bltz $s1, loi           # i < 0\n    li   $t0, 1\n    beq  $s0, $t0, mang1\n    li   $t0, 2\n    beq  $s0, $t0, mang2\n    j    loi\nmang1:\n    lw   $t1, size1\n    slt  $t2, $s1, $t1      # i < size1 ?\n    beq  $t2, $zero, loi\n    la   $t3, array1\n    sll  $t4, $s1, 2        # word: dia chi = array1 + 4*i\n    add  $t3, $t3, $t4\n    lw   $s2, 0($t3)\n    j    in\nmang2:\n    lw   $t1, size2\n    slt  $t2, $s1, $t1\n    beq  $t2, $zero, loi\n    la   $t3, array2\n    add  $t3, $t3, $s1      # byte: dia chi = array2 + i\n    lb   $s2, 0($t3)\nin:\n    li   $v0, 4\n    la   $a0, sPt\n    syscall\n    li   $v0, 1\n    move $a0, $s2\n    syscall\n    j    exit\nloi:\n    li   $v0, 4\n    la   $a0, sLoi\n    syscall\nexit:\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "1\n3",
    "out": "Phan tu: 8"
   },
   {
    "in": "2\n15",
    "out": "Phan tu: 16"
   },
   {
    "in": "1\n10",
    "out": "Chi so khong hop le"
   },
   {
    "in": "2\n-1",
    "out": "Chi so khong hop le"
   },
   {
    "in": "3\n0",
    "out": "Chi so khong hop le"
   }
  ]
 },
 "mang6": {
  "code": "# Nhap chuoi (toi da 100 ky tu), in chuoi dao nguoc (bo ky tu '\\n')\n.data\nbuf:  .space 101\nsDao: .asciiz \"Chuoi dao: \"\n.text\nmain:\n    li   $v0, 8\n    la   $a0, buf\n    li   $a1, 101\n    syscall\n    la   $t0, buf           # tim cuoi chuoi\n    li   $t3, 10\ntimcuoi:\n    lb   $t1, 0($t0)\n    beq  $t1, $zero, dao\n    beq  $t1, $t3, dao\n    addi $t0, $t0, 1\n    j    timcuoi\ndao:\n    sb   $zero, 0($t0)      # cat '\\n'\n    addi $t0, $t0, -1       # q = cuoi\n    la   $t2, buf           # p = dau\ndoi:\n    slt  $t4, $t2, $t0      # p < q ?\n    beq  $t4, $zero, in\n    lb   $t5, 0($t2)\n    lb   $t6, 0($t0)\n    sb   $t6, 0($t2)\n    sb   $t5, 0($t0)\n    addi $t2, $t2, 1\n    addi $t0, $t0, -1\n    j    doi\nin:\n    li   $v0, 4\n    la   $a0, sDao\n    syscall\n    la   $a0, buf\n    syscall\n    li   $v0, 10\n    syscall\n",
  "tests": [
   {
    "in": "abc d",
    "out": "Chuoi dao: d cba"
   },
   {
    "in": "UIT",
    "out": "Chuoi dao: TIU"
   },
   {
    "in": "x",
    "out": "Chuoi dao: x"
   }
  ]
 },
 "tt1": {
  "code": "# Nhap n (0..12), tinh n! bang thu tuc de quy fact(n): tham so $a0, ket qua $v0\n.data\nsGt: .asciiz \"! = \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0\n    move $a0, $s0\n    jal  fact\n    move $s1, $v0\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 4\n    la   $a0, sGt\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 10\n    syscall\n\n# int fact(int n) { if (n < 1) return 1; return n * fact(n - 1); }\nfact:\n    addi $sp, $sp, -8       # cap 2 o tren stack\n    sw   $ra, 4($sp)        # luu dia chi tra ve\n    sw   $a0, 0($sp)        # luu n\n    slti $t0, $a0, 1\n    beq  $t0, $zero, L1     # n >= 1 thi goi de quy\n    li   $v0, 1\n    addi $sp, $sp, 8\n    jr   $ra\nL1:\n    addi $a0, $a0, -1\n    jal  fact               # fact(n - 1)\n    lw   $a0, 0($sp)        # lay lai n\n    lw   $ra, 4($sp)\n    addi $sp, $sp, 8\n    mul  $v0, $a0, $v0      # n * fact(n - 1)\n    jr   $ra\n",
  "tests": [
   {
    "in": "0",
    "out": "0! = 1"
   },
   {
    "in": "5",
    "out": "5! = 120"
   },
   {
    "in": "12",
    "out": "12! = 479001600"
   }
  ]
 },
 "tt2": {
  "code": "# Nhap n (1..40), in n so Fibonacci dau tien (F0 = 0, F1 = 1); dung thu tuc fib(k) tra ve F(k)\n.data\nsSp: .asciiz \" \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0           # n\n    li   $s1, 0             # k\nlap:\n    beq  $s1, $s0, exit\n    move $a0, $s1\n    jal  fib\n    move $a0, $v0\n    li   $v0, 1\n    syscall\n    li   $v0, 4\n    la   $a0, sSp\n    syscall\n    addi $s1, $s1, 1\n    j    lap\nexit:\n    li   $v0, 10\n    syscall\n\n# int fib(int k): tinh lap, khong goi thu tuc khac nen khong can luu $ra\nfib:\n    li   $t0, 0             # a = F(0)\n    li   $t1, 1             # b = F(1)\nfl:\n    beq  $a0, $zero, fx\n    add  $t2, $t0, $t1      # a, b = b, a + b\n    move $t0, $t1\n    move $t1, $t2\n    addi $a0, $a0, -1\n    j    fl\nfx:\n    move $v0, $t0\n    jr   $ra\n",
  "tests": [
   {
    "in": "1",
    "out": "0"
   },
   {
    "in": "7",
    "out": "0 1 1 2 3 5 8"
   },
   {
    "in": "10",
    "out": "0 1 1 2 3 5 8 13 21 34"
   }
  ]
 },
 "tt3": {
  "code": "# Nhap a, b, c; thu tuc max3(a, b, c) goi max2 hai lan (thu tuc long nhau, phai luu $ra)\n.data\nsMax: .asciiz \"Max: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $a0, $v0\n    li   $v0, 5\n    syscall\n    move $a1, $v0\n    li   $v0, 5\n    syscall\n    move $a2, $v0\n    jal  max3\n    move $s0, $v0\n    li   $v0, 4\n    la   $a0, sMax\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 10\n    syscall\n\n# int max3(int a, int b, int c) { return max2(max2(a, b), c); }\nmax3:\n    addi $sp, $sp, -8\n    sw   $ra, 4($sp)\n    sw   $a2, 0($sp)        # c co the bi ghi de, luu lai\n    jal  max2               # max2(a, b)\n    move $a0, $v0\n    lw   $a1, 0($sp)        # c\n    jal  max2               # max2(max2(a, b), c)\n    lw   $ra, 4($sp)\n    addi $sp, $sp, 8\n    jr   $ra\n\n# int max2(int x, int y)\nmax2:\n    move $v0, $a0\n    slt  $t0, $a0, $a1\n    beq  $t0, $zero, m2x\n    move $v0, $a1\nm2x:\n    jr   $ra\n",
  "tests": [
   {
    "in": "3\n9\n-1",
    "out": "Max: 9"
   },
   {
    "in": "-5\n-2\n-7",
    "out": "Max: -2"
   },
   {
    "in": "4\n4\n4",
    "out": "Max: 4"
   }
  ]
 },
 "tt4": {
  "code": "# Nhap n va n so nguyen vao mang; thu tuc sum(dia chi mang $a0, n $a1) dung con tro, tra tong ve $v0\n.data\n.align 2\nA:     .space 400\nsTong: .asciiz \"Tong: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $s0, $v0\n    la   $t0, A\n    li   $t1, 0\nnhap:\n    beq  $t1, $s0, goi\n    li   $v0, 5\n    syscall\n    sw   $v0, 0($t0)\n    addi $t0, $t0, 4\n    addi $t1, $t1, 1\n    j    nhap\ngoi:\n    la   $a0, A\n    move $a1, $s0\n    jal  sum\n    move $s1, $v0\n    li   $v0, 4\n    la   $a0, sTong\n    syscall\n    li   $v0, 1\n    move $a0, $s1\n    syscall\n    li   $v0, 10\n    syscall\n\n# int sum(int *p, int n)\nsum:\n    li   $v0, 0\n    sll  $t0, $a1, 2\n    add  $t0, $a0, $t0      # end = p + n\nsl:\n    beq  $a0, $t0, sx\n    lw   $t1, 0($a0)\n    add  $v0, $v0, $t1\n    addi $a0, $a0, 4\n    j    sl\nsx:\n    jr   $ra\n",
  "tests": [
   {
    "in": "4\n1\n2\n3\n4",
    "out": "Tong: 10"
   },
   {
    "in": "3\n-1\n-2\n5",
    "out": "Tong: 2"
   },
   {
    "in": "1\n-7",
    "out": "Tong: -7"
   }
  ]
 },
 "tt5": {
  "code": "# Nhap a, n (n >= 0); thu tuc de quy pow(a, n) = a * pow(a, n - 1), pow(a, 0) = 1\n.data\nsKq: .asciiz \"Ket qua: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $a0, $v0           # a\n    li   $v0, 5\n    syscall\n    move $a1, $v0           # n\n    jal  pow\n    move $s0, $v0\n    li   $v0, 4\n    la   $a0, sKq\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 10\n    syscall\n\npow:\n    bne  $a1, $zero, pw\n    li   $v0, 1             # pow(a, 0) = 1\n    jr   $ra\npw:\n    addi $sp, $sp, -4\n    sw   $ra, 0($sp)\n    addi $a1, $a1, -1\n    jal  pow                # pow(a, n - 1); $a0 khong doi trong pow nen khong can luu\n    mul  $v0, $a0, $v0\n    lw   $ra, 0($sp)\n    addi $sp, $sp, 4\n    jr   $ra\n",
  "tests": [
   {
    "in": "2\n10",
    "out": "Ket qua: 1024"
   },
   {
    "in": "3\n0",
    "out": "Ket qua: 1"
   },
   {
    "in": "-2\n3",
    "out": "Ket qua: -8"
   }
  ]
 },
 "tt6": {
  "code": "# Lab 4: nhap a, b, c, d; thu tuc proc_example tra ve 2 gia tri:\n#   $v0 = (a + b) - (c + d), $v1 = (a - b) + (c - d); than ham dung $s0, $s1 nen phai luu/khoi phuc\n.data\ns1: .asciiz \"(a+b)-(c+d) = \"\ns2: .asciiz \"\\n(a-b)+(c-d) = \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $a0, $v0\n    li   $v0, 5\n    syscall\n    move $a1, $v0\n    li   $v0, 5\n    syscall\n    move $a2, $v0\n    li   $v0, 5\n    syscall\n    move $a3, $v0\n    jal  proc_example\n    move $t0, $v0\n    move $t1, $v1\n    li   $v0, 4\n    la   $a0, s1\n    syscall\n    li   $v0, 1\n    move $a0, $t0\n    syscall\n    li   $v0, 4\n    la   $a0, s2\n    syscall\n    li   $v0, 1\n    move $a0, $t1\n    syscall\n    li   $v0, 10\n    syscall\n\nproc_example:\n    addi $sp, $sp, -8\n    sw   $s0, 4($sp)        # $s0, $s1 la thanh ghi duoc bao toan\n    sw   $s1, 0($sp)\n    add  $t0, $a0, $a1      # a + b\n    add  $t1, $a2, $a3      # c + d\n    sub  $s0, $t0, $t1\n    sub  $t0, $a0, $a1      # a - b\n    sub  $t1, $a2, $a3      # c - d\n    add  $s1, $t0, $t1\n    move $v0, $s0\n    move $v1, $s1\n    lw   $s1, 0($sp)\n    lw   $s0, 4($sp)\n    addi $sp, $sp, 8\n    jr   $ra\n",
  "tests": [
   {
    "in": "5\n3\n2\n1",
    "out": "(a+b)-(c+d) = 5\n(a-b)+(c-d) = 3"
   },
   {
    "in": "1\n2\n3\n4",
    "out": "(a+b)-(c+d) = -4\n(a-b)+(c-d) = -2"
   }
  ]
 },
 "tt7": {
  "code": "# Nhap a, b >= 0 (khong dong thoi bang 0); thu tuc de quy gcd(a, b) = b == 0 ? a : gcd(b, a % b)\n.data\nsUc: .asciiz \"UCLN: \"\n.text\nmain:\n    li   $v0, 5\n    syscall\n    move $a0, $v0\n    li   $v0, 5\n    syscall\n    move $a1, $v0\n    jal  gcd\n    move $s0, $v0\n    li   $v0, 4\n    la   $a0, sUc\n    syscall\n    li   $v0, 1\n    move $a0, $s0\n    syscall\n    li   $v0, 10\n    syscall\n\ngcd:\n    bne  $a1, $zero, gd\n    move $v0, $a0\n    jr   $ra\ngd:\n    addi $sp, $sp, -4\n    sw   $ra, 0($sp)\n    div  $a0, $a1\n    move $a0, $a1           # a = b\n    mfhi $a1                # b = a % b\n    jal  gcd\n    lw   $ra, 0($sp)\n    addi $sp, $sp, 4\n    jr   $ra\n",
  "tests": [
   {
    "in": "48\n18",
    "out": "UCLN: 6"
   },
   {
    "in": "17\n5",
    "out": "UCLN: 1"
   },
   {
    "in": "0\n9",
    "out": "UCLN: 9"
   }
  ]
 }
};
if (typeof module !== 'undefined' && module.exports) module.exports = { MIPS };
