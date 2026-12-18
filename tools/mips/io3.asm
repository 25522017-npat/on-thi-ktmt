#@in b
#@out Truoc: a\nSau: c\nLoai: chu thuong
#@in Z
#@out Truoc: Y\nSau: [\nLoai: chu hoa
#@in 5
#@out Truoc: 4\nSau: 6\nLoai: so
#@in #
#@out Truoc: "\nSau: $\ninvalid type
# Nhap 1 ky tu: in ky tu lien truoc, lien sau va loai ky tu
.data
sTruoc:  .asciiz "Truoc: "
sSau:    .asciiz "\nSau: "
sSo:     .asciiz "\nLoai: so"
sThuong: .asciiz "\nLoai: chu thuong"
sHoa:    .asciiz "\nLoai: chu hoa"
sLoi:    .asciiz "\ninvalid type"
.text
main:
    li   $v0, 12            # doc 1 ky tu
    syscall
    move $s0, $v0

    li   $v0, 4
    la   $a0, sTruoc
    syscall
    li   $v0, 11            # in ky tu
    addi $a0, $s0, -1
    syscall
    li   $v0, 4
    la   $a0, sSau
    syscall
    li   $v0, 11
    addi $a0, $s0, 1
    syscall

    slti $t0, $s0, 48       # < '0'
    bne  $t0, $zero, khac
    slti $t0, $s0, 58       # <= '9'
    bne  $t0, $zero, laSo
    slti $t0, $s0, 65       # < 'A'
    bne  $t0, $zero, khac
    slti $t0, $s0, 91       # <= 'Z'
    bne  $t0, $zero, laHoa
    slti $t0, $s0, 97       # < 'a'
    bne  $t0, $zero, khac
    slti $t0, $s0, 123      # <= 'z'
    bne  $t0, $zero, laThuong
khac:
    la   $a0, sLoi
    j    inLoai
laSo:
    la   $a0, sSo
    j    inLoai
laHoa:
    la   $a0, sHoa
    j    inLoai
laThuong:
    la   $a0, sThuong
inLoai:
    li   $v0, 4
    syscall
    li   $v0, 10
    syscall
