#@in 5\n4\n-1\n7\n0\n-1
#@out -1 -1 0 4 7
#@in 1\n3
#@out 3
#@in 4\n9\n8\n7\n6
#@out 6 7 8 9
# Nhap n va n so nguyen, sap xep tang dan (bubble sort), in cach nhau dau cach
.data
.align 2
A:   .space 400
sSp: .asciiz " "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # n
    la   $s1, A
    li   $t0, 0
nhap:
    beq  $t0, $s0, sort
    li   $v0, 5
    syscall
    sll  $t1, $t0, 2
    add  $t1, $s1, $t1
    sw   $v0, 0($t1)        # A[i] = x
    addi $t0, $t0, 1
    j    nhap
sort:
    addi $s2, $s0, -1       # so luot = n - 1
ngoai:
    blez $s2, in            # het luot
    move $t0, $s1           # p = A
    sll  $t1, $s2, 2
    add  $t1, $s1, $t1      # p dung o A + 4*luot
trong:
    beq  $t0, $t1, hetluot
    lw   $t2, 0($t0)
    lw   $t3, 4($t0)
    slt  $t4, $t3, $t2      # A[j+1] < A[j] ?
    beq  $t4, $zero, kdoi
    sw   $t3, 0($t0)        # doi cho
    sw   $t2, 4($t0)
kdoi:
    addi $t0, $t0, 4
    j    trong
hetluot:
    addi $s2, $s2, -1
    j    ngoai
in:
    li   $t0, 0
inlap:
    beq  $t0, $s0, exit
    sll  $t1, $t0, 2
    add  $t1, $s1, $t1
    lw   $a0, 0($t1)
    li   $v0, 1
    syscall
    li   $v0, 4
    la   $a0, sSp
    syscall
    addi $t0, $t0, 1
    j    inlap
exit:
    li   $v0, 10
    syscall
