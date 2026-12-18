#@in 1
#@out 0
#@in 7
#@out 0 1 1 2 3 5 8
#@in 10
#@out 0 1 1 2 3 5 8 13 21 34
# Nhap n (1..40), in n so Fibonacci dau tien (F0 = 0, F1 = 1); dung thu tuc fib(k) tra ve F(k)
.data
sSp: .asciiz " "
.text
main:
    li   $v0, 5
    syscall
    move $s0, $v0           # n
    li   $s1, 0             # k
lap:
    beq  $s1, $s0, exit
    move $a0, $s1
    jal  fib
    move $a0, $v0
    li   $v0, 1
    syscall
    li   $v0, 4
    la   $a0, sSp
    syscall
    addi $s1, $s1, 1
    j    lap
exit:
    li   $v0, 10
    syscall

# int fib(int k): tinh lap, khong goi thu tuc khac nen khong can luu $ra
fib:
    li   $t0, 0             # a = F(0)
    li   $t1, 1             # b = F(1)
fl:
    beq  $a0, $zero, fx
    add  $t2, $t0, $t1      # a, b = b, a + b
    move $t0, $t1
    move $t1, $t2
    addi $a0, $a0, -1
    j    fl
fx:
    move $v0, $t0
    jr   $ra
