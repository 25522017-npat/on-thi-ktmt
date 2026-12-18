#@in 7
#@out 7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63
#@in -2
#@out -2 x 1 = -2\n-2 x 2 = -4\n-2 x 3 = -6\n-2 x 4 = -8\n-2 x 5 = -10\n-2 x 6 = -12\n-2 x 7 = -14\n-2 x 8 = -16\n-2 x 9 = -18
# Nhap n, in bang cuu chuong n (n x 1 ... n x 9), moi dong mot phep nhan
.data
sX:  .asciiz " x "
sB:  .asciiz " = "
sNl: .asciiz "\n"
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # n
    li   $s1, 1             # i
lap:
    slti $t0, $s1, 10       # i <= 9
    beq  $t0, $zero, het
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    la   $a0, sX
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 4
    la   $a0, sB
    syscall
    li   $v0, 1
    mul  $a0, $s0, $s1
    syscall
    li   $v0, 4
    la   $a0, sNl
    syscall
    addi $s1, $s1, 1
    j    lap
het:
    li   $v0, 10
    syscall
