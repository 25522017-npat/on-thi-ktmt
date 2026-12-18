#@in 3\n9\n-1
#@out Max: 9
#@in -5\n-2\n-7
#@out Max: -2
#@in 4\n4\n4
#@out Max: 4
# Nhap a, b, c; thu tuc max3(a, b, c) goi max2 hai lan (thu tuc long nhau, phai luu $ra)
.data
sMax: .asciiz "Max: "
.text
main:
    li   $v0, 5
    syscall
    move $a0, $v0
    li   $v0, 5
    syscall
    move $a1, $v0
    li   $v0, 5
    syscall
    move $a2, $v0
    jal  max3
    move $s0, $v0
    li   $v0, 4
    la   $a0, sMax
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 10
    syscall

# int max3(int a, int b, int c) { return max2(max2(a, b), c); }
max3:
    addi $sp, $sp, -8
    sw   $ra, 4($sp)
    sw   $a2, 0($sp)        # c co the bi ghi de, luu lai
    jal  max2               # max2(a, b)
    move $a0, $v0
    lw   $a1, 0($sp)        # c
    jal  max2               # max2(max2(a, b), c)
    lw   $ra, 4($sp)
    addi $sp, $sp, 8
    jr   $ra

# int max2(int x, int y)
max2:
    move $v0, $a0
    slt  $t0, $a0, $a1
    beq  $t0, $zero, m2x
    move $v0, $a1
m2x:
    jr   $ra
