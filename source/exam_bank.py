# -*- coding: utf-8 -*-
"""名校期末风格（原创 8 题）：判断、单选、读程序、改错。按公开 985 期末常见题型重新命题，不复制试卷原文。"""
from lab_bank import prog

MODULE = {"id": "exam", "name": "名校期末风格", "desc": "判断/函数指针/宏/结构体指针/位运算/内存安全（拓展）"}


def judge(diff, stem, correct, explain, pitfall=""):
    return {"module": "exam", "style": "判断", "type": "choice", "difficulty": diff, "stem": stem.strip(),
            "options": ["正确", "错误"], "answer_index": 0 if correct else 1,
            "explain": explain.strip(), "pitfall": pitfall.strip(), "moduleLabel": MODULE["name"]}


def choice4(diff, stem, options, ans, explain, pitfall=""):
    return {"module": "exam", "style": "单选", "type": "choice", "difficulty": diff, "stem": stem.strip(),
            "options": options, "answer_index": ans, "explain": explain.strip(),
            "pitfall": pitfall.strip(), "moduleLabel": MODULE["name"]}


def readq(diff, stem, output, explain, pitfall=""):
    return {"module": "exam", "style": "读程序", "type": "self", "difficulty": diff, "stem": stem.strip(),
            "answer": "```text\n" + output.strip() + "\n```", "explain": explain.strip(),
            "pitfall": pitfall.strip(), "moduleLabel": MODULE["name"]}


def slotq(diff, stem, answer, explain, pitfall=""):
    return {"module": "exam", "style": "程序填空", "type": "self", "difficulty": diff, "stem": stem.strip(),
            "answer": answer.strip(), "explain": explain.strip(),
            "pitfall": pitfall.strip(), "moduleLabel": MODULE["name"]}


def fixq(diff, stem, answer, explain, pitfall=""):
    return {"module": "exam", "style": "改错", "type": "self", "difficulty": diff, "stem": stem.strip(),
            "answer": answer.strip(), "explain": explain.strip(),
            "pitfall": pitfall.strip(), "moduleLabel": MODULE["name"]}


_QS = [
    judge(2, r"""判断：在标准 C 中，`char s[3] = "abc";` 是合法的初始化，但数组 s 中没有字符串结束符 `'\0'`；若把 s 当作字符串传给 `printf("%s", s)`，行为未定义。""",
          True,
          "C 允许用字符串字面量初始化字符数组；如果数组长度恰好等于字面量字符个数（不含结尾 `'\\0'`），则不会写入结束符。字符串函数和 `%s` 都依赖 `'\\0'`，没有它就会越界读，属于未定义行为。应写 `char s[4] = \"abc\";` 或 `char s[] = \"abc\";`。",
          "别把“合法初始化”与“能当字符串用”混为一谈。"),
    judge(2, r"""判断：在 `int *p, q;` 中，p 是指向 int 的指针，q 是 int 变量；如果希望 p、q 都是指针，应写 `int *p, *q;`。""",
          True,
          "声明中的 `*` 只作用于紧跟其后的声明符：`int *p, q;` 等价于 `int *p; int q;`。多个指针要分别加 `*`，或分开声明。",
          "`int *p, q;` 不等于 `int *p, *q;`；初始化时同理 `int *p = &a, q = 0;`。"),
    choice4(1, r"""执行下面程序段后输出（ ）。

```c
int a[4] = {10, 20, 30, 40};
int *p = a + 1;
printf("%d %d\n", *p, *(p + 2));
```""",
            ["20 30", "20 40", "10 30", "10 40"], 1,
            "`a + 1` 指向 `a[1]`，`*p` 是 20；`p + 2` 指向 `a[3]`，`*(p + 2)` 是 40。指针加减整数的步长是“元素个数”，不是字节数。",
            "指针加 1 移动一个元素，不是移动 1 字节；数组下标从 0 开始。"),
    choice4(2, r"""下列声明中，表示“指向函数的指针，该函数接收两个 int 参数并返回 int”的是（ ）。""",
            ["int *fp(int, int);", "int (*fp)(int, int);", "int *(*fp)(int, int);", "int fp(int, int);"], 1,
            "函数指针的声明要先把 `*fp` 用括号括起来：`int (*fp)(int, int);`。`int *fp(int,int);` 是“返回 int* 的函数”；`int fp(int,int);` 是函数声明；`int *(*fp)(int,int);` 是指向“返回 int* 的函数”的指针。",
            "函数指针的 * 必须和名字括在一起；读声明从名字开始：fp 是指针 → 指向函数(int,int) → 返回 int。"),
    readq(2, r"""阅读程序，写出输出：

```c
#include <stdio.h>
#define SQR(x) x * x

int main(void)
{
    int a = 3;
    printf("%d %d\n", SQR(a + 1), SQR(a + 1) / 2);
    return 0;
}
```""",
          "7 6",
          "宏是文本替换，不计算参数、不加括号：`SQR(a + 1)` 展开为 `a + 1 * a + 1`，按优先级算得 `3 + 3 + 1 = 7`。第二个表达式 `SQR(a + 1) / 2` 展开为 `a + 1 * a + 1 / 2`，其中 `1/2` 是整数除法得 0，所以结果是 `3 + 3 + 0 = 6`（不是 `7/2=3`）。正确写法是 `#define SQR(x) ((x)*(x))` 或用函数。",
          "宏参数必须整体加括号；宏展开后再按运算符优先级计算，`SQR(a+1)/2` 会变成 `a + 1*a + 1/2`。"),
    readq(2, r"""阅读程序，写出输出：

```c
#include <stdio.h>
struct Node { int v; struct Node *next; };
int main(void)
{
    struct Node c = {3, NULL};
    struct Node b = {2, &c};
    struct Node a = {1, &b};
    struct Node *p = &a;
    int s = 0;
    while (p != NULL) {
        s += p->v;
        p = p->next;
    }
    printf("%d\n", s);
    return 0;
}
```""",
          "6",
          "a、b、c 通过 next 指针串成 1→2→3 的链表。p 从 &a 开始，依次访问 1、2、3，累加得 6；p 为 NULL 时结束。`p->v` 相当于 `(*p).v`，`p = p->next` 让指针沿链表后移。",
          "结构体指针访问成员用 `->`；遍历链表先判断 p 非空再访问 p->v；`NULL` 需包含 `<stddef.h>` 或 `<stdio.h>`（本环境可用）。"),
    readq(2, r"""阅读程序，写出输出（unsigned 为 32 位）：

```c
#include <stdio.h>
int main(void)
{
    unsigned x = 0xF0u;
    int c = 0;
    while (x != 0) {
        x &= x - 1;
        c++;
    }
    printf("%d\n", c);
    return 0;
}
```""",
          "4",
          "`x & (x - 1)` 会清除 x 的最低位的 1（其余位不变）。0xF0 = 11110000₂ 有 4 个 1，循环 4 次后 x 变成 0，c=4。该技巧常用于统计二进制中 1 的个数。",
          "`x & (x - 1)` 清最低位 1；不要和 `x & -x`（取最低位 1）混淆；位运算用无符号数更稳。"),
    fixq(2, r"""**改错题**：下面程序想分配 5 个 int 的空间、赋值后输出第一个元素，但存在编译/运行错误。请找出主要错误并写出修正后的代码（至少 2 处）。

```c
#include <stdio.h>

int main(void)
{
    int i, *p = (int *)malloc(5 * sizeof(int));
    if (p == NULL) return 1;
    for (i = 0; i < 5; i++) p[i] = i * 10;
    free(p);
    printf("%d\n", p[0]);
    return 0;
}
```""",
          r"""**主要错误**
1. 使用 `malloc` 却没有 `#include <stdlib.h>`：C99 起隐式函数声明不合法（编译器会报错/警告），会导致 `malloc` 返回值被错误当作 int。
2. `free(p);` 之后又访问 `p[0]` 是释放后使用（use-after-free），属于未定义行为；`free` 后 `p` 成为悬空指针。
3. （习惯）`free(p)` 后应把 `p = NULL;`；若还要输出，应在 `free` 之前输出，或释放后不再访问。

**修正后的代码**
```c
#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int i, *p = (int *)malloc(5 * sizeof(int));
    if (p == NULL) { printf("malloc failed\n"); return 1; }
    for (i = 0; i < 5; i++) p[i] = i * 10;
    printf("%d\n", p[0]);      /* 先使用 */
    free(p);                   /* 再释放 */
    p = NULL;
    return 0;
}
```""",
          "**考点**：`malloc/free` 要包含 `<stdlib.h>`；释放后不能再解引用（悬空指针）；`free(NULL)` 合法但 `free` 后访问非法；`malloc` 可能返回 NULL 要判空。",
          "free 之后访问是 UB；malloc 后判空；free 后置 NULL。"),
    judge(2, r"""判断：`int a[3][4];` 中 `a[1]` 是一个含 4 个 int 的一维数组；在大多数表达式中它会转换为指向 `a[1][0]` 的 `int *`，可以作为实参传给 `void f(int *p)`。""",
          True,
          "二维数组 `a[3][4]` 的每一行 `a[i]` 是一个含 4 个 int 的一维数组；作为实参时数组名转换为指向首元素的指针（类型 `int *`，值是 `&a[i][0]`）。但 `a` 本身转换为 `int (*)[4]`（指向行的指针），类型不同，不能直接传给 `int *` 形参。",
          "`a[1]` 退化为 `int *`；`a` 退化为 `int (*)[4]`；`sizeof(a[1])` 是 16（若 int 4 字节），`sizeof(a)` 是 48。"),
    choice4(2, r"""在 int 占 4 字节、结构体按 4 字节对齐的环境下，下面结构体 `sizeof(struct S)` 的值是（ ）。

```c
struct S { char c; int x; char d; };
```""",
            ["6", "8", "9", "12"], 3,
            "成员按对齐要求填充：`c` 占 1 字节，后补 3 字节使 `x` 对齐到 4 的倍数；`x` 占 4 字节；`d` 占 1 字节；结构体总大小要按最大对齐（4）补齐到 12 字节。成员顺序会改变 `sizeof`，不要依赖它做通信协议布局。",
            "结构体有填充字节，`sizeof` 不等于成员大小简单相加；用 `offsetof` 看偏移；协议序列化要逐字段写。"),
    choice4(2, r"""下列声明中，`p` 是“指向含 4 个 int 的数组的指针”的是（ ）。""",
            ["int *p[4];", "int (*p)[4];", "int *(*p)[4];", "int p[4];"], 1,
            "`int (*p)[4];` 中 `(*p)` 先说明 p 是指针，再指向 `int[4]`；`p + 1` 移动 4 个 int（若 int 4 字节则 16 字节）。`int *p[4];` 是 4 个 `int *` 的数组；`int p[4];` 是 int 数组。",
            "数组指针与指针数组：`int (*p)[4]` 是指针（一行）；`int *p[4]` 是数组（4 个指针）。"),
    readq(2, r"""阅读程序，写出输出：

```c
#include <stdio.h>
int f(void)
{
    static int x = 1;
    x *= 2;
    return x;
}
int main(void)
{
    int a = f(), b = f(), c = f();
    printf("%d %d %d\n", a, b, c);
    return 0;
}
```""",
          "2 4 8",
          "`static int x = 1;` 只在第一次进入 f 时初始化一次，之后每次调用保留上次的值：依次变成 2、4、8。主函数把三次返回值分别存入 a、b、c 再输出，避免依赖函数实参求值顺序。",
          "static 局部变量只初始化一次且跨调用保留；不要在同一个 printf 的多个实参里调用会改同一状态的函数，实参求值顺序未指定。"),
    readq(2, r"""阅读程序，写出输出：

```c
#include <stdio.h>
int main(void)
{
    char s[] = "abcdef";
    char *p = s + 2;
    printf("%c %s %d\n", *p, p, (int)(p - s));
    return 0;
}
```""",
          "c cdef 2",
          "`s` 是字符数组，`s + 2` 指向字符 `'c'`，所以 `*p` 输出 `c`，`%s` 从 p 开始输出到结束符得到 `cdef`；`p - s` 是同一数组内两个指针相减，得到元素个数 2。",
          "`%s` 需要指向字符串首字符的指针；`p - s` 仅在同一数组对象内有定义；`char s[]` 可修改，`char *p = \"abcdef\"` 指向字符串字面量不可修改。"),
    readq(2, r"""阅读程序，写出输出（unsigned 为 32 位）：

```c
#include <stdio.h>
int main(void)
{
    unsigned x = 0x0Fu;
    x <<= 2;
    printf("%u %u\n", x, x & 0x3Cu);
    return 0;
}
```""",
          "60 60",
          "`0x0F` = 15，左移 2 位得到 `0x3C` = 60；`0x3C & 0x3C` 仍为 0x3C = 60。十六进制 `0x` 前缀便于按位观察。",
          "无符号数左移按模 2^32 回绕（移位量小于位宽时）；`0x0F` 是 15 不是 15 进制；按位与用 `&` 不是 `&&`。"),
    fixq(2, r"""**改错题**：下面程序想从 `data.txt` 读取一个整数并输出，请找出主要错误并写出修正后的代码（至少 2 处）。

```c
#include <stdio.h>

int main(void)
{
    FILE *fp = fopen("data.txt", "r");
    int x;
    fscanf(fp, "%d", x);
    fclose(fp);
    printf("%d\n", x);
    return 0;
}
```""",
          r"""**主要错误**
1. `fopen` 可能失败返回 `NULL`，没有判空就直接传给 `fscanf/fclose`，空指针解引用是未定义行为。
2. `fscanf(fp, "%d", x);` 少写了取地址符 `&`，应写成 `&x`。
3. 未检查 `fscanf` 的返回值（应为 1）；读取失败时 x 未赋值却被输出。
4. 若打开失败，后面 `fclose(fp)` 也会对空指针操作。

**修正后的代码**
```c
#include <stdio.h>

int main(void)
{
    FILE *fp = fopen("data.txt", "r");
    int x;
    if (fp == NULL) { printf("open failed\n"); return 1; }
    if (fscanf(fp, "%d", &x) != 1) { fclose(fp); return 1; }
    fclose(fp);
    printf("%d\n", x);
    return 0;
}
```""",
          "**考点**：文件打开必须判 `NULL`；`fscanf` 普通变量要 `&`；检查读写函数返回值；`fclose` 要在确认打开成功后调用。",
          "fopen 后判空、fscanf 加 &、检查返回值、fclose 配对。"),
    slotq(2, r"""**程序填空**：下面函数用递归求两个正整数的最大公约数（辗转相除法），请补全两处空白。

```c
int gcd(int a, int b)
{
    return b == 0 ? a : gcd(______, ______);
}
```

例如 `gcd(18, 12)` 返回 6。""",
          "第一空填 `b`，第二空填 `a % b`。完整语句：`return b == 0 ? a : gcd(b, a % b);` 当 b 为 0 时返回 a；否则递归求 gcd(b, a % b)，每轮参数变小，最终到达出口。",
          "**思路**：gcd(a,b)=gcd(b,a%b)，出口是 b==0 时返回 a；形参顺序是 (b, a % b)，不要写成 (a % b, b)。**复杂度**：O(log min(a,b))。",
          "递归出口 b==0；调用 gcd(b, a % b)。"),
]

QUESTIONS = []
for i, q in enumerate(_QS, 1):
    q = dict(q)
    q["id"] = f"a-exam-{i}"
    q["module"] = "exam"
    q["moduleLabel"] = MODULE["name"]
    QUESTIONS.append(q)
