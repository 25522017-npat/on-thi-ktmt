#@in 0
#@out 0! = 1
#@in 5
#@out 5! = 120
#@in 12
#@out 12! = 479001600
# Nhap n (0..12), tinh n! bang thu tuc de quy fact(n): tham so $a0, ket qua $v0
.data
sGt: .asciiz "! = "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0
    move $a0, $s0
    jal  fact
    move $s1, $v0
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    la   $a0, sGt
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 10
    syscall

# int fact(int n) { if (n < 1) return 1; return n * fact(n - 1); }
fact:
    addi $sp, $sp, -8       # cap 2 o tren stack
    sw   $ra, 4($sp)        # luu dia chi tra ve
    sw   $a0, 0($sp)        # luu n
    slti $t0, $a0, 1
    beq  $t0, $zero, L1     # n >= 1 thi goi de quy
    li   $v0, 1
    addi $sp, $sp, 8
    jr   $ra
L1:
    addi $a0, $a0, -1
    jal  fact               # fact(n - 1)
    lw   $a0, 0($sp)        # lay lai n
    lw   $ra, 4($sp)
    addi $sp, $sp, 8
    mul  $v0, $a0, $v0      # n * fact(n - 1)
    jr   $ra
