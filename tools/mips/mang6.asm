#@in abc d
#@out Chuoi dao: d cba
#@in UIT
#@out Chuoi dao: TIU
#@in x
#@out Chuoi dao: x
# Nhap chuoi (toi da 100 ky tu), in chuoi dao nguoc (bo ky tu '\n')
.data
buf:  .space 101
sDao: .asciiz "Chuoi dao: "
.text
main:
    li   $v0, 8
    la   $a0, buf
    li   $a1, 101
    syscall
    la   $t0, buf           # tim cuoi chuoi
    li   $t3, 10
timcuoi:
    lb   $t1, 0($t0)
    beq  $t1, $zero, dao
    beq  $t1, $t3, dao
    addi $t0, $t0, 1
    j    timcuoi
dao:
    sb   $zero, 0($t0)      # cat '\n'
    addi $t0, $t0, -1       # q = cuoi
    la   $t2, buf           # p = dau
doi:
    slt  $t4, $t2, $t0      # p < q ?
    beq  $t4, $zero, in
    lb   $t5, 0($t2)
    lb   $t6, 0($t0)
    sb   $t6, 0($t2)
    sb   $t5, 0($t0)
    addi $t2, $t2, 1
    addi $t0, $t0, -1
    j    doi
in:
    li   $v0, 4
    la   $a0, sDao
    syscall
    la   $a0, buf
    syscall
    li   $v0, 10
    syscall
