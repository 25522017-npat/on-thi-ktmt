#@in 12\n18
#@out UCLN: 6\nBCNN: 36
#@in 7\n5
#@out UCLN: 1\nBCNN: 35
#@in 10\n10
#@out UCLN: 10\nBCNN: 10
#@in 1\n9
#@out UCLN: 1\nBCNN: 9
# Nhap a, b > 0; tim UCLN (thuat toan Euclid) va BCNN = a / UCLN * b
.data
sUc: .asciiz "UCLN: "
sBc: .asciiz "\nBCNN: "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # a
    li   $v0, 5
    syscall
    move $s1, $v0           # b
    move $t0, $s0           # x = a
    move $t1, $s1           # y = b
euclid:
    beq  $t1, $zero, xong   # while (y != 0)
    div  $t0, $t1
    mfhi $t2                # r = x % y
    move $t0, $t1           # x = y
    move $t1, $t2           # y = r
    j    euclid
xong:
    move $s2, $t0           # UCLN
    div  $s0, $s2
    mflo $t3                # a / UCLN
    mul  $s3, $t3, $s1      # BCNN
    li   $v0, 4
    la   $a0, sUc
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 4
    la   $a0, sBc
    syscall
    li   $v0, 1
    move $a0, $s3
    syscall
    li   $v0, 10
    syscall
