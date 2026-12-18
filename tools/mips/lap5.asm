#@in Hello World 2026
#@out Chu hoa: 2\nChu thuong: 8\nChu so: 4
#@in UIT-CE119
#@out Chu hoa: 5\nChu thuong: 0\nChu so: 3
#@in abc
#@out Chu hoa: 0\nChu thuong: 3\nChu so: 0
# Nhap chuoi, dem so chu hoa, chu thuong, chu so
.data
buf:  .space 101
sHoa: .asciiz "Chu hoa: "
sTh:  .asciiz "\nChu thuong: "
sSo:  .asciiz "\nChu so: "
.text
main:
    li   $v0, 8
    la   $a0, buf
    li   $a1, 101
    syscall
    li   $s0, 0             # hoa
    li   $s1, 0             # thuong
    li   $s2, 0             # so
    la   $t0, buf
lap:
    lb   $t1, 0($t0)
    beq  $t1, $zero, het
    slti $t2, $t1, 48       # < '0'
    bne  $t2, $zero, tiep
    slti $t2, $t1, 58       # <= '9'
    bne  $t2, $zero, laSo
    slti $t2, $t1, 65
    bne  $t2, $zero, tiep
    slti $t2, $t1, 91       # 'A'..'Z'
    bne  $t2, $zero, laHoa
    slti $t2, $t1, 97
    bne  $t2, $zero, tiep
    slti $t2, $t1, 123      # 'a'..'z'
    bne  $t2, $zero, laTh
    j    tiep
laSo:
    addi $s2, $s2, 1
    j    tiep
laHoa:
    addi $s0, $s0, 1
    j    tiep
laTh:
    addi $s1, $s1, 1
tiep:
    addi $t0, $t0, 1
    j    lap
het:
    li   $v0, 4
    la   $a0, sHoa
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    la   $a0, sTh
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 4
    la   $a0, sSo
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 10
    syscall
