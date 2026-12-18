#@in 7\n2
#@out Tong: 9\nHieu: 5\nTich: 14\nThuong: 3\nDu: 1
#@in -7\n2
#@out Tong: -5\nHieu: -9\nTich: -14\nThuong: -3\nDu: -1
#@in 5\n0
#@out Tong: 5\nHieu: 5\nTich: 0\nKhong chia duoc
# Nhap a, b; in tong, hieu, tich, thuong, du
.data
sTong:  .asciiz "Tong: "
sHieu:  .asciiz "\nHieu: "
sTich:  .asciiz "\nTich: "
sThuong: .asciiz "\nThuong: "
sDu:    .asciiz "\nDu: "
sLoi:   .asciiz "\nKhong chia duoc"
.text
main:
    li $v0, 5              # doc a
    syscall
    move $s0, $v0
    li $v0, 5              # doc b
    syscall
    move $s1, $v0

    la $a0, sTong          # tong
    li $v0, 4
    syscall
    add $a0, $s0, $s1
    li $v0, 1
    syscall

    la $a0, sHieu          # hieu
    li $v0, 4
    syscall
    sub $a0, $s0, $s1
    li $v0, 1
    syscall

    la $a0, sTich          # tich (lay 32 bit thap)
    li $v0, 4
    syscall
    mul $a0, $s0, $s1
    li $v0, 1
    syscall

    beq $s1, $zero, chia0  # b = 0 thi khong chia
    div $s0, $s1
    la $a0, sThuong
    li $v0, 4
    syscall
    mflo $a0
    li $v0, 1
    syscall
    la $a0, sDu
    li $v0, 4
    syscall
    mfhi $a0
    li $v0, 1
    syscall
    j exit
chia0:
    la $a0, sLoi
    li $v0, 4
    syscall
exit:
    li $v0, 10
    syscall
