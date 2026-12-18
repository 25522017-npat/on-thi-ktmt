#@in 4\n5\n8\n5\n1\n5
#@out Vi tri: 0
#@in 4\n5\n8\n5\n1\n1
#@out Vi tri: 3
#@in 3\n1\n2\n3\n9
#@out Vi tri: -1
# Nhap n, n so nguyen, roi nhap x; in chi so dau tien (tinh tu 0) co gia tri x, khong co thi in -1
.data
.align 2
A:   .space 400
sVt: .asciiz "Vi tri: "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0
    la   $t0, A
    sll  $t1, $s0, 2
    add  $s1, $t0, $t1      # end
nhap:
    beq  $t0, $s1, nhapx
    li   $v0, 5
    syscall
    sw   $v0, 0($t0)
    addi $t0, $t0, 4
    j    nhap
nhapx:
    li   $v0, 5
    syscall
    move $s2, $v0           # x
    la   $t0, A
    li   $s3, 0             # i
tim:
    beq  $t0, $s1, khongco
    lw   $t2, 0($t0)
    beq  $t2, $s2, in
    addi $t0, $t0, 4
    addi $s3, $s3, 1
    j    tim
khongco:
    li   $s3, -1
in:
    li   $v0, 4
    la   $a0, sVt
    syscall
    li   $v0, 1
    move $a0, $s3
    syscall
    li   $v0, 10
    syscall
