#@in 10
#@out Sum = 55
#@in 1
#@out Sum = 1
#@in 0
#@out Sum = 0
#@in -3
#@out Sum = 0
# Nhap N, tinh Sum = 1 + 2 + ... + N (N <= 0 thi Sum = 0)
# i -> $s0, N -> $s1, Sum -> $s2 (giong Lab 2)
.data
sKq: .asciiz "Sum = "
.text
main:
    li   $v0, 5
    syscall
    move $s1, $v0           # N
    li   $s2, 0             # Sum = 0
    li   $s0, 1             # i = 1
lap:
    slt  $t0, $s1, $s0      # N < i ?
    bne  $t0, $zero, het    # i > N thi thoat
    add  $s2, $s2, $s0      # Sum = Sum + i
    addi $s0, $s0, 1        # ++i
    j    lap
het:
    li   $v0, 4
    la   $a0, sKq
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 10
    syscall
