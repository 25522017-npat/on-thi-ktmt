#@in 1230
#@out Tong chu so: 6\nSo dao nguoc: 321
#@in 7
#@out Tong chu so: 7\nSo dao nguoc: 7
#@in 0
#@out Tong chu so: 0\nSo dao nguoc: 0
#@in 90817
#@out Tong chu so: 25\nSo dao nguoc: 71809
# Nhap n >= 0: in tong cac chu so va so dao nguoc
.data
sTong: .asciiz "Tong chu so: "
sDao:  .asciiz "\nSo dao nguoc: "
.text
main:
    li   $v0, 5
    syscall
    move $t0, $v0           # n
    li   $s0, 0             # tong
    li   $s1, 0             # so dao
    li   $t9, 10
lap:
    beq  $t0, $zero, het    # while (n > 0)
    div  $t0, $t9
    mfhi $t1                # chu so cuoi
    mflo $t0                # n = n / 10
    add  $s0, $s0, $t1
    mul  $s1, $s1, $t9
    add  $s1, $s1, $t1      # dao = dao*10 + chu so
    j    lap
het:
    li   $v0, 4
    la   $a0, sTong
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    la   $a0, sDao
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 10
    syscall
