#@in 5\n3\n-2\n9\n0\n9
#@out Max: 9\nMin: -2\nTong: 19
#@in 1\n-5
#@out Max: -5\nMin: -5\nTong: -5
#@in 4\n-1\n-8\n-3\n-8
#@out Max: -1\nMin: -8\nTong: -20
# Nhap n (1..100) va n so nguyen; dung con tro in Max, Min, Tong
.data
.align 2
A:    .space 400
sMax: .asciiz "Max: "
sMin: .asciiz "\nMin: "
sTong: .asciiz "\nTong: "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # n
    la   $t0, A             # con tro p = A
    sll  $t1, $s0, 2
    add  $s1, $t0, $t1      # end = A + 4n
nhap:
    beq  $t0, $s1, xuly
    li   $v0, 5
    syscall
    sw   $v0, 0($t0)        # *p = so vua nhap
    addi $t0, $t0, 4        # p++
    j    nhap
xuly:
    la   $t0, A
    lw   $s2, 0($t0)        # max = A[0]
    move $s3, $s2           # min = A[0]
    li   $s4, 0             # tong
duyet:
    beq  $t0, $s1, in
    lw   $t2, 0($t0)
    add  $s4, $s4, $t2
    slt  $t3, $s2, $t2      # max < x ?
    beq  $t3, $zero, kmin
    move $s2, $t2
kmin:
    slt  $t3, $t2, $s3      # x < min ?
    beq  $t3, $zero, tiep
    move $s3, $t2
tiep:
    addi $t0, $t0, 4
    j    duyet
in:
    li   $v0, 4
    la   $a0, sMax
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 4
    la   $a0, sMin
    syscall
    li   $v0, 1
    move $a0, $s3
    syscall
    li   $v0, 4
    la   $a0, sTong
    syscall
    li   $v0, 1
    move $a0, $s4
    syscall
    li   $v0, 10
    syscall
