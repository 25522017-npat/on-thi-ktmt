#@in 1
#@out 1 khong la so nguyen to
#@in 2
#@out 2 la so nguyen to
#@in 9
#@out 9 khong la so nguyen to
#@in 49
#@out 49 khong la so nguyen to
#@in 97
#@out 97 la so nguyen to
# Nhap n >= 0, kiem tra n co phai so nguyen to khong
.data
sLa:    .asciiz " la so nguyen to"
sKhong: .asciiz " khong la so nguyen to"
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # n
    slti $t0, $s0, 2        # n < 2 -> khong
    bne  $t0, $zero, khong
    li   $s1, 2             # d = 2
lap:
    mul  $t1, $s1, $s1      # d*d
    slt  $t0, $s0, $t1      # n < d*d -> het uoc can thu
    bne  $t0, $zero, la
    div  $s0, $s1
    mfhi $t2                # n % d
    beq  $t2, $zero, khong
    addi $s1, $s1, 1
    j    lap
la:
    la   $s2, sLa
    j    in
khong:
    la   $s2, sKhong
in:
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    move $a0, $s2
    syscall
    li   $v0, 10
    syscall
