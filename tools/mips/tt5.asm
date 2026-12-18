#@in 2\n10
#@out Ket qua: 1024
#@in 3\n0
#@out Ket qua: 1
#@in -2\n3
#@out Ket qua: -8
# Nhap a, n (n >= 0); thu tuc de quy pow(a, n) = a * pow(a, n - 1), pow(a, 0) = 1
.data
sKq: .asciiz "Ket qua: "
.text
main:
    li   $v0, 5
    syscall
    move $a0, $v0           # a
    li   $v0, 5
    syscall
    move $a1, $v0           # n
    jal  pow
    move $s0, $v0
    li   $v0, 4
    la   $a0, sKq
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 10
    syscall

pow:
    bne  $a1, $zero, pw
    li   $v0, 1             # pow(a, 0) = 1
    jr   $ra
pw:
    addi $sp, $sp, -4
    sw   $ra, 0($sp)
    addi $a1, $a1, -1
    jal  pow                # pow(a, n - 1); $a0 khong doi trong pow nen khong can luu
    mul  $v0, $a0, $v0
    lw   $ra, 0($sp)
    addi $sp, $sp, 4
    jr   $ra
