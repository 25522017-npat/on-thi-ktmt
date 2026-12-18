#@in 3725
#@out Gio: 1\nPhut: 2\nGiay: 5
#@in 59
#@out Gio: 0\nPhut: 0\nGiay: 59
#@in 86399
#@out Gio: 23\nPhut: 59\nGiay: 59
# Nhap so giay n >= 0, doi ra gio, phut, giay
.data
sGio:  .asciiz "Gio: "
sPhut: .asciiz "\nPhut: "
sGiay: .asciiz "\nGiay: "
.text
main:
    li   $v0, 5
    syscall
    move $t0, $v0
    li   $t1, 3600
    div  $t0, $t1
    mflo $s0                # gio
    mfhi $t2                # so giay con lai
    li   $t1, 60
    div  $t2, $t1
    mflo $s1                # phut
    mfhi $s2                # giay

    li   $v0, 4
    la   $a0, sGio
    syscall
    li   $v0, 1
    move $a0, $s0
    syscall
    li   $v0, 4
    la   $a0, sPhut
    syscall
    li   $v0, 1
    move $a0, $s1
    syscall
    li   $v0, 4
    la   $a0, sGiay
    syscall
    li   $v0, 1
    move $a0, $s2
    syscall
    li   $v0, 10
    syscall
