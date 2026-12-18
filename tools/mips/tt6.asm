#@in 5\n3\n2\n1
#@out (a+b)-(c+d) = 5\n(a-b)+(c-d) = 3
#@in 1\n2\n3\n4
#@out (a+b)-(c+d) = -4\n(a-b)+(c-d) = -2
# Lab 4: nhap a, b, c, d; thu tuc proc_example tra ve 2 gia tri:
#   $v0 = (a + b) - (c + d), $v1 = (a - b) + (c - d); than ham dung $s0, $s1 nen phai luu/khoi phuc
.data
s1: .asciiz "(a+b)-(c+d) = "
s2: .asciiz "\n(a-b)+(c-d) = "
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
    li   $v0, 5
    syscall
    move $a3, $v0
    jal  proc_example
    move $t0, $v0
    move $t1, $v1
    li   $v0, 4
    la   $a0, s1
    syscall
    li   $v0, 1
    move $a0, $t0
    syscall
    li   $v0, 4
    la   $a0, s2
    syscall
    li   $v0, 1
    move $a0, $t1
    syscall
    li   $v0, 10
    syscall

proc_example:
    addi $sp, $sp, -8
    sw   $s0, 4($sp)        # $s0, $s1 la thanh ghi duoc bao toan
    sw   $s1, 0($sp)
    add  $t0, $a0, $a1      # a + b
    add  $t1, $a2, $a3      # c + d
    sub  $s0, $t0, $t1
    sub  $t0, $a0, $a1      # a - b
    sub  $t1, $a2, $a3      # c - d
    add  $s1, $t0, $t1
    move $v0, $s0
    move $v1, $s1
    lw   $s1, 0($sp)
    lw   $s0, 4($sp)
    addi $sp, $sp, 8
    jr   $ra
