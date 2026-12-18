#@in Truong Dai hoc Cong nghe Thong tin
#@out Ban da nhap: Truong Dai hoc Cong nghe Thong tin\nDo dai: 34
#@in a b
#@out Ban da nhap: a b\nDo dai: 3
# Nhap mot chuoi (toi da 100 ky tu), in lai chuoi va do dai (khong tinh '\n')
.data
buf:   .space 101
sNhap: .asciiz "Ban da nhap: "
sDai:  .asciiz "Do dai: "
.text
main:
    li   $v0, 8             # doc chuoi
    la   $a0, buf
    li   $a1, 101
    syscall

    li   $v0, 4
    la   $a0, sNhap
    syscall
    la   $a0, buf           # chuoi da co '\n' o cuoi (neu con cho)
    syscall

    la   $t0, buf           # con tro chay tren chuoi
    li   $t1, 0             # dem
    li   $t3, 10            # ma ASCII cua '\n'
dem:
    lb   $t2, 0($t0)
    beq  $t2, $zero, xong   # gap '\0'
    beq  $t2, $t3, xong     # gap '\n'
    addi $t1, $t1, 1
    addi $t0, $t0, 1
    j    dem
xong:
    li   $v0, 4
    la   $a0, sDai
    syscall
    li   $v0, 1
    move $a0, $t1
    syscall
    li   $v0, 10
    syscall
