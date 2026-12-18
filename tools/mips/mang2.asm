#@in 6\n4\n-3\n0\n7\n-8\n5
#@out So phan tu chan: 3\nTong phan tu am: -11
#@in 3\n1\n3\n5
#@out So phan tu chan: 0\nTong phan tu am: 0
# Nhap n va n so nguyen; dem so phan tu chan, tinh tong cac phan tu am (dung con tro)
.data
.align 2
A:     .space 400
sChan: .asciiz "So phan tu chan: "
sAm:   .asciiz "\nTong phan tu am: "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0
    la   $t0, A
    sll  $t1, $s0, 2
    add  $s1, $t0, $t1      # end
nhap:
    beq  $t0, $s1, xuly
    li   $v0, 5
    syscall
    sw   $v0, 0($t0)
    addi $t0, $t0, 4
    j    nhap
xuly:
    la   $t0, A
    li   $s2, 0             # dem chan
    li   $s3, 0             # tong am
duyet:
    beq  $t0, $s1, in
    lw   $t2, 0($t0)
    andi $t3, $t2, 1        # bit 0 = 0 la so chan (dung ca voi so am bu 2)
    bne  $t3, $zero, kam
    addi $s2, $s2, 1
kam:
    slt  $t3, $t2, $zero
    beq  $t3, $zero, tiep
    add  $s3, $s3, $t2
tiep:
    addi $t0, $t0, 4
    j    duyet
in:
    li   $v0, 4
    la   $a0, sChan
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 4
    la   $a0, sAm
    syscall
    li   $v0, 1
    move $a0, $s3
    syscall
    li   $v0, 10
    syscall
