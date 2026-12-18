#@in 48\n18
#@out UCLN: 6
#@in 17\n5
#@out UCLN: 1
#@in 0\n9
#@out UCLN: 9
# Nhap a, b >= 0 (khong dong thoi bang 0); thu tuc de quy gcd(a, b) = b == 0 ? a : gcd(b, a % b)
.data
sUc: .asciiz "UCLN: "
.text
main:
    li   $v0, 5
    syscall
    move $a0, $v0
    li   $v0, 5
    syscall
    move $a1, $v0
    jal  gcd
    move $s0, $v0
    li   $v0, 4
    la   $a0, sUc
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 10
    syscall

gcd:
    bne  $a1, $zero, gd
    move $v0, $a0
    jr   $ra
gd:
    addi $sp, $sp, -4
    sw   $ra, 0($sp)
    div  $a0, $a1
    move $a0, $a1           # a = b
    mfhi $a1                # b = a % b
    jal  gcd
    lw   $ra, 0($sp)
    addi $sp, $sp, 4
    jr   $ra
