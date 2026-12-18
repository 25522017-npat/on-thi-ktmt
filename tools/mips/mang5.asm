#@in 1\n3
#@out Phan tu: 8
#@in 2\n15
#@out Phan tu: 16
#@in 1\n10
#@out Chi so khong hop le
#@in 2\n-1
#@out Chi so khong hop le
#@in 3\n0
#@out Chi so khong hop le
# Lab 3: nguoi dung nhap mang thu may (1 hoac 2) va chi so, in phan tu tuong ung
.data
array1: .word 5, 6, 7, 8, 1, 2, 3, 9, 10, 4
size1:  .word 10
array2: .byte 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
size2:  .word 16
sPt:    .asciiz "Phan tu: "
sLoi:   .asciiz "Chi so khong hop le"
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # mang thu may
    li   $v0, 5
    syscall
    move $s1, $v0           # chi so i
    bltz $s1, loi           # i < 0
    li   $t0, 1
    beq  $s0, $t0, mang1
    li   $t0, 2
    beq  $s0, $t0, mang2
    j    loi
mang1:
    lw   $t1, size1
    slt  $t2, $s1, $t1      # i < size1 ?
    beq  $t2, $zero, loi
    la   $t3, array1
    sll  $t4, $s1, 2        # word: dia chi = array1 + 4*i
    add  $t3, $t3, $t4
    lw   $s2, 0($t3)
    j    in
mang2:
    lw   $t1, size2
    slt  $t2, $s1, $t1
    beq  $t2, $zero, loi
    la   $t3, array2
    add  $t3, $t3, $s1      # byte: dia chi = array2 + i
    lb   $s2, 0($t3)
in:
    li   $v0, 4
    la   $a0, sPt
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    j    exit
loi:
    li   $v0, 4
    la   $a0, sLoi
    syscall
exit:
    li   $v0, 10
    syscall
