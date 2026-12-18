#@in 4\n1\n2\n3\n4
#@out Tong: 10
#@in 3\n-1\n-2\n5
#@out Tong: 2
#@in 1\n-7
#@out Tong: -7
# Nhap n va n so nguyen vao mang; thu tuc sum(dia chi mang $a0, n $a1) dung con tro, tra tong ve $v0
.data
.align 2
A:     .space 400
sTong: .asciiz "Tong: "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0
    la   $t0, A
    li   $t1, 0
nhap:
    beq  $t1, $s0, goi
    li   $v0, 5
    syscall
    sw   $v0, 0($t0)
    addi $t0, $t0, 4
    addi $t1, $t1, 1
    j    nhap
goi:
    la   $a0, A
    move $a1, $s0
    jal  sum
    move $s1, $v0
    li   $v0, 4
    la   $a0, sTong
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 10
    syscall

# int sum(int *p, int n)
sum:
    li   $v0, 0
    sll  $t0, $a1, 2
    add  $t0, $a0, $t0      # end = p + n
sl:
    beq  $a0, $t0, sx
    lw   $t1, 0($a0)
    add  $v0, $v0, $t1
    addi $a0, $a0, 4
    j    sl
sx:
    jr   $ra
