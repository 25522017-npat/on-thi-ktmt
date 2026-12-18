#@in q
#@out Chu hoa: Q
#@in a
#@out Chu hoa: A
#@in z
#@out Chu hoa: Z
#@in G
#@out Khong phai chu thuong
#@in {
#@out Khong phai chu thuong
# Nhap 1 ky tu; neu la chu thuong thi in chu hoa tuong ung
.data
sHoa: .asciiz "Chu hoa: "
sLoi: .asciiz "Khong phai chu thuong"
.text
main:
    li   $v0, 12
    syscall
    move $s0, $v0
    slti $t0, $s0, 97       # < 'a'
    bne  $t0, $zero, loi
    slti $t0, $s0, 123      # > 'z'
    beq  $t0, $zero, loi
    li   $v0, 4
    la   $a0, sHoa
    syscall
    li   $v0, 11
    addi $a0, $s0, -32      # 'a' - 'A' = 32
    syscall
    j    exit
loi:
    li   $v0, 4
    la   $a0, sLoi
    syscall
exit:
    li   $v0, 10
    syscall
