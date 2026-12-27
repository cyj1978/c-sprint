# -*- coding: utf-8 -*-
"""实验室招新 C 基础专项（原创变式，15 题）：基础编程、字符串与指针、数组与指针、结构体综合、矩阵、Debug 挑战。
不收录任何内部考题原文；仅按用户提供的两份实验室招新题考点重新命题与改写。
"""
LAB_MODULES = [
    {"id": "basic", "name": "基础编程", "desc": "数位、素数、斐波那契、阶乘溢出、筛选统计"},
    {"id": "string", "name": "字符串与指针", "desc": "fgets、指针遍历、字符分类、字母数字译码"},
    {"id": "array", "name": "数组与指针", "desc": "指针冒泡、原地循环右移、选择排序与平均"},
    {"id": "struct", "name": "结构体综合", "desc": "学生成绩系统、结构体指针查找与修改"},
    {"id": "matrix", "name": "矩阵", "desc": "方阵转置、鞍点查找与边界"},
    {"id": "debug", "name": "Debug 挑战", "desc": "15 分钟找 5 处漏洞：字符串统计、最值与平均"},
]


def prog(module, diff, stem, code, explain, pitfall=""):
    return {
        "module": module, "style": "编程", "type": "self", "difficulty": diff,
        "stem": stem.strip(), "answer": "```c\n" + code.strip() + "\n```",
        "explain": explain.strip(), "pitfall": pitfall.strip(),
    }


def bugq(module, stem, answer, explain, pitfall=""):
    return {
        "module": module, "style": "改错", "type": "self", "difficulty": 2,
        "stem": stem.strip(), "answer": answer.strip(), "explain": explain.strip(), "pitfall": pitfall.strip(),
    }


GROUPS = [
    ("basic", [
        prog("basic", 2, r"""给定一个非零整数 x（−10^9 ≤ x ≤ 10^9），先求 |x| 的各位数字之和 s，再判断 s 是否为素数。输出 s 以及判断结果。

输入：一行一个整数 x（x ≠ 0）。
输出：一行 `s yes`（s 是素数）或 `s no`（s 不是素数）。

样例输入：
```text
-97
```

样例输出：
```text
16 no
```""", r"""#include <stdio.h>

int is_prime(int n)
{
    int i;
    if (n < 2) return 0;
    for (i = 2; i * i <= n; i++)
        if (n % i == 0) return 0;
    return 1;
}

int main(void)
{
    long long x, s = 0;
    scanf("%lld", &x);
    if (x < 0) x = -x;
    while (x > 0) {
        s += x % 10;
        x /= 10;
    }
    printf("%lld %s\n", s, is_prime((int)s) ? "yes" : "no");
    return 0;
}""", """**思路**：先把负数转正，再循环取个位累加得到数位和；素性判断只需试除到 √s。数位和极小（≤90），不会溢出 int。

**易错点**：负数要先取绝对值；s=0 或 1 不是素数；`i * i <= n` 当 n 很大时可能溢出，本人数位和很小，工程上可写 `i <= n / i`。样例中 97 的数位和是 16，16 不是素数。""",
             "先处理负数，再拆位；素数判断单独写函数更清晰。"),

        prog("basic", 2, r"""编写函数计算斐波那契数列第 n 项：F(0)=0，F(1)=1，F(n)=F(n−1)+F(n−2)（n≥2）。

输入：一行一个整数 n（0 ≤ n ≤ 40）。
输出：F(n)。

样例输入：
```text
10
```

样例输出：
```text
55
```""", r"""#include <stdio.h>

long long fib(int n)
{
    if (n <= 1) return n;          /* F(0)=0, F(1)=1 */
    long long a = 0, b = 1, c;
    for (int i = 2; i <= n; i++) {
        c = a + b;
        a = b;
        b = c;
    }
    return b;
}

int main(void)
{
    int n;
    scanf("%d", &n);
    printf("%lld\n", fib(n));
    return 0;
}""", """**思路**：迭代写法用 a=F(i−2)、b=F(i−1) 滚动前进，O(n) 时间 O(1) 空间。n≤40 时 F(40)=102334155，int 能装下，但用 long long 更稳。

**易错点**：递归版 `fib(n)=fib(n−1)+fib(n−2)` 会重复计算大量子问题，n=40 时很慢；函数参数和返回值类型要一致；n=0 时返回 0 不要漏。""",
             "n 稍大时递归会指数爆炸，用迭代；注意 F(0)=0 的边界。"),

        prog("basic", 2, r"""输入一个正整数 n（0 ≤ n ≤ 20），输出 n!（规定 0! = 1）。要求用循环实现，不调用库函数。

输入：一行一个整数 n。
输出：n! 的精确值。

样例输入：
```text
20
```

样例输出：
```text
2432902008176640000
```""", r"""#include <stdio.h>

int main(void)
{
    int n, i;
    long long fact = 1;
    scanf("%d", &n);
    for (i = 2; i <= n; i++) fact *= i;
    printf("%lld\n", fact);
    return 0;
}""", """**思路**：累乘器初值必须是 1；从 2 乘到 n，0! 和 1! 都自然得到 1。

**易错点**：`int` 最大约 2.1×10^9，12! = 479001600 还能装，13! 起溢出，所以用 `long long`；20! 约 2.43×10^18，刚好在 long long（约 9.22×10^18）范围内；21! 就会溢出，必须用高精度。输出用 `%lld`。""",
             "累乘初值 1；阶乘增长极快，先看 n 上限选类型。"),

        prog("basic", 2, r"""输入正整数 N（1 ≤ N ≤ 10000），找出 1～N 中所有“能被 5 整除、但不能被 3 整除”的数。先按升序在一行输出这些数（空格分隔），再输出个数与总和。

输入：一行一个整数 N。
输出：两行；第一行为满足条件的数（若没有则输出空行），第二行为 `count sum`。

样例输入：
```text
30
```

样例输出：
```text
5 10 20 25
count=4 sum=60
```""", r"""#include <stdio.h>

int main(void)
{
    int n, i, cnt = 0;
    long long sum = 0;
    scanf("%d", &n);
    for (i = 1; i <= n; i++) {
        if (i % 5 == 0 && i % 3 != 0) {
            if (cnt > 0) putchar(' ');
            printf("%d", i);
            cnt++;
            sum += i;
        }
    }
    putchar('\n');
    printf("count=%d sum=%lld\n", cnt, sum);
    return 0;
}""", """**思路**：一次遍历 1～N，条件 `i % 5 == 0 && i % 3 != 0` 同时成立就输出并累加；用 cnt 控制空格，避免行首/行尾多余空格。

**易错点**：条件别写成 `i%5==0 && i%3==0`；输出格式要严格按题目；N 较大时 sum 用 long long；没有满足条件的数时循环不输出数字，换行仍然要有。""",
             "能被 5 整除且不能被 3 整除；空格用“先判断 cnt>0”最稳。"),
    ]),

    ("string", [
        prog("string", 2, r"""从键盘读入一行字符串（可含空格，长度不超过 200），用**指针遍历**统计其中大写字母、小写字母、数字字符、空格和其他字符的个数，并输出。

输入：一行字符串（以换行结束）。
输出：一行五个整数，依次为 大写、小写、数字、空格、其他。

样例输入：
```text
Hi 2026!
```

样例输出：
```text
1 1 4 1 1
```""", r"""#include <stdio.h>

int main(void)
{
    char s[205];
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    int upper = 0, lower = 0, digit = 0, space = 0, other = 0;
    for (const char *p = s; *p != '\0' && *p != '\n'; p++) {
        if (*p >= 'A' && *p <= 'Z') upper++;
        else if (*p >= 'a' && *p <= 'z') lower++;
        else if (*p >= '0' && *p <= '9') digit++;
        else if (*p == ' ') space++;
        else other++;
    }
    printf("%d %d %d %d %d\n", upper, lower, digit, space, other);
    return 0;
}""", """**思路**：`fgets` 读整行（保留空格），指针 `p` 从头走到 `'\0'`；遇到 `'\n'` 停止，不把换行算进“其他”。按字符区间分类，不用 `<ctype.h>` 也可以。

**易错点**：`scanf("%s", s)` 遇到空格就停，不适合整行；`gets` 已被 C11 移除；循环条件别写成 `<= strlen(s)`，会多算结束符；指针遍历要写成 `*p` 或 `p[i]`，并保留 `const`；字符分类区间必须用 `&&`。""",
             "fgets 会读入换行要跳过；字符区间用 'A'..'Z' 并且不要忘 &&。"),

        prog("string", 2, r"""输入一串长度不超过 100 的字符（可含字母、数字和符号）。按原顺序把其中的字母拼成一行输出，把数字拼成另一行输出；其他字符忽略。不得调用现成的字符筛选/转换函数。

输入：一行字符串。
输出：两行，第一行 `letters:字母串`，第二行 `digits:数字串`（没有字母/数字时对应位置为空）。

样例输入：
```text
abC123@hello456#X7
```

样例输出：
```text
letters:abChelloX
digits:1234567
```""", r"""#include <stdio.h>

int main(void)
{
    char s[105], letters[105], digits[105];
    int lc = 0, dc = 0;
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    for (char *p = s; *p != '\0' && *p != '\n'; p++) {
        if ((*p >= 'a' && *p <= 'z') || (*p >= 'A' && *p <= 'Z'))
            letters[lc++] = *p;
        else if (*p >= '0' && *p <= '9')
            digits[dc++] = *p;
    }
    letters[lc] = '\0';
    digits[dc] = '\0';
    printf("letters:%s\n", letters);
    printf("digits:%s\n", digits);
    return 0;
}""", """**思路**：准备两个字符数组当“收集桶”，指针遍历原串：字母进 letters，数字进 digits，最后手动补 `'\0'` 才能当字符串用。

**易错点**：忘记补结束符会输出乱码；数字判断是 `'0'～'9'` 而不是 `0～9`；大小写都要收；输入长度要限制在缓冲区容量内，`fgets` 留出 `'\0'` 与换行空间。""",
             "目标字符数组要补 '\\0'；判断数字用字符 '0' 到 '9'。"),
    ]),

    ("array", [
        prog("array", 2, r"""输入 n 个整数（1 ≤ n ≤ 10），编写函数 `void bubble(int *a, int n)`，用**指针**完成从小到大冒泡排序，并在主函数输出排序结果。

输入：第一行 n，第二行 n 个整数。
输出：一行升序排列的 n 个整数，空格分隔。

样例输入：
```text
5
5 1 4 2 8
```

样例输出：
```text
1 2 4 5 8
```""", r"""#include <stdio.h>

void bubble(int *a, int n)
{
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            if (*(a + j) > *(a + j + 1)) {
                int t = *(a + j);
                *(a + j) = *(a + j + 1);
                *(a + j + 1) = t;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}

int main(void)
{
    int n, i, a[15];
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%d", &a[i]);
    bubble(a, n);
    for (i = 0; i < n; i++)
        printf("%d%c", a[i], i + 1 < n ? ' ' : '\n');
    return 0;
}""", """**思路**：`int *a` 接收数组首地址，`*(a+j)` 等价 `a[j]`。冒泡每趟把较大值交换到后面；若某趟没有交换说明已有序，可提前退出。

**易错点**：内层循环写 `j < n - 1 - i`，不要写 `n - i`；外层外层只到 `n-2`；交换必须用临时变量；函数内不能再用 `sizeof(a)/sizeof(a[0])` 算长度，必须传 n。""",
             "指针形参 a 可当数组用；冒泡内层边界 n-1-i。"),

        prog("array", 2, r"""输入 n 个整数（1 ≤ n ≤ 100）和一个非负整数 k，将数组循环向右移动 k 位：末尾移出的元素从开头补回。要求只用原数组与指针操作，不使用第二个数组。

输入：第一行 n；第二行 n 个整数；第三行 k（0 ≤ k ≤ 10^9）。
输出：移动后的一行数组，空格分隔。

样例输入：
```text
5
1 2 3 4 5
2
```

样例输出：
```text
4 5 1 2 3
```""", r"""#include <stdio.h>

void reverse_range(int *l, int *r)
{
    while (l < r) {
        int t = *l;
        *l = *r;
        *r = t;
        l++;
        r--;
    }
}

int main(void)
{
    int n, k, i, a[105];
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &k);
    k %= n;                       /* 移动 n 次等于没动 */
    if (k > 0) {
        reverse_range(a, a + n - 1);          /* 整体反转 */
        reverse_range(a, a + k - 1);          /* 前 k 个反转 */
        reverse_range(a + k, a + n - 1);      /* 其余反转 */
    }
    for (i = 0; i < n; i++)
        printf("%d%c", a[i], i + 1 < n ? ' ' : '\n');
    return 0;
}""", """**思路**：三次反转法：先反转整个数组，再反转前 k 个，最后反转其余部分，整体效果就是循环右移 k 位。全程只用原数组和指针，O(n) 时间 O(1) 额外空间。

**易错点**：k 可能大于 n，必须先 `k %= n`；`a + n - 1` 是最后一个元素的指针；k=0 时三次反转后应保持原样，跳过或处理边界；n≥1 时 `a + n - 1` 合法。""",
             "循环右移 = 整体反转 + 前 k 反转 + 后 n-k 反转；先 k%=n。"),

        prog("array", 2, r"""输入 n 个整数（1 ≤ n ≤ 100），用选择排序升序输出，并输出它们的平均值（保留两位小数）。

输入：第一行 n；第二行 n 个整数（|a[i]| ≤ 10^4）。
输出：第一行升序数组；第二行平均值，格式 `avg=%.2f`。

样例输入：
```text
5
4 1 3 2 5
```

样例输出：
```text
1 2 3 4 5
avg=3.00
```""", r"""#include <stdio.h>

int main(void)
{
    int n, i, j, a[105];
    long long sum = 0;
    scanf("%d", &n);
    for (i = 0; i < n; i++) { scanf("%d", &a[i]); sum += a[i]; }
    for (i = 0; i < n - 1; i++) {
        int k = i;
        for (j = i + 1; j < n; j++)
            if (a[j] < a[k]) k = j;
        if (k != i) { int t = a[i]; a[i] = a[k]; a[k] = t; }
    }
    for (i = 0; i < n; i++)
        printf("%d%c", a[i], i + 1 < n ? ' ' : '\n');
    printf("avg=%.2f\n", (double)sum / n);
    return 0;
}""", """**思路**：选择排序第 i 趟在 i..n-1 里选最小值的下标 k，与 a[i] 交换；平均分用 `(double)sum / n`。

**易错点**：`sum / n` 是整数除法，必须强制转换；求和用 long long 防溢出；内层从 `i+1` 开始；`%.2f` 会自动四舍五入到两位。""",
             "选择排序每趟记录最小下标；平均值先转 double 再除。"),
    ]),

    ("struct", [
        prog("struct", 3, r"""设计学生成绩管理程序（最多 10 人）：
1. 输入 n（1≤n≤10），再输入 n 名学生的学号、姓名（不含空格，长度<20）和三门课成绩（double）；
2. 计算每人的总分和平均分；
3. 按总分从高到低排序（总分相同按学号升序）；
4. 输出排序后的学号、姓名、三门成绩、总分、平均分（两位小数）；
5. 输入一个学号查询，找到则输出该生信息（含平均分），否则输出 `not found`。

输入：第一行 n；接下来 n 行学生；最后一行待查询学号。
输出：排序后的 n 行，然后查询结果一行。

样例输入：
```text
3
1002 Li 80 90 70
1001 Wang 85 85 80
1003 Zhao 60 70 80
1001
```

样例输出：
```text
1001 Wang 85.0 85.0 80.0 250.0 83.33
1002 Li 80.0 90.0 70.0 240.0 80.00
1003 Zhao 60.0 70.0 80.0 210.0 70.00
1001 Wang 85.0 85.0 80.0 250.0 83.33
```""", r"""#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int id;
    char name[20];
    double s[3], total, avg;
} Student;

int cmp(const void *a, const void *b)
{
    const Student *x = (const Student *)a;
    const Student *y = (const Student *)b;
    if (x->total != y->total)
        return (y->total > x->total) - (y->total < x->total);
    return (x->id > y->id) - (x->id < y->id);
}

void print_stu(const Student *p)
{
    printf("%d %s %.1f %.1f %.1f %.1f %.2f\n",
           p->id, p->name, p->s[0], p->s[1], p->s[2], p->total, p->avg);
}

int main(void)
{
    int n, i, query;
    Student st[10];
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d %18s %lf %lf %lf", &st[i].id, st[i].name,
              &st[i].s[0], &st[i].s[1], &st[i].s[2]);
        st[i].total = st[i].s[0] + st[i].s[1] + st[i].s[2];
        st[i].avg = st[i].total / 3.0;
    }
    qsort(st, n, sizeof(st[0]), cmp);
    for (i = 0; i < n; i++) print_stu(&st[i]);
    scanf("%d", &query);
    for (i = 0; i < n; i++) {
        if (st[i].id == query) { print_stu(&st[i]); return 0; }
    }
    printf("not found\n");
    return 0;
}""", """**思路**：结构体把学号、姓名、三门成绩、总分、平均分放在一起；录入后立即算总分/均分；`qsort` 比较器先按总分降序、再按学号升序；查询线性扫描即可（n≤10）。

**易错点**：`scanf` 读 double 用 `%lf`，输出用 `%f/%.2f`；`char name[20]` 读入用 `%19s` 防越界；`qsort` 比较器返回负数/0/正数；查询在排序后仍能按学号找到（顺序无关）；平均分不要写整数除法。""",
             "结构体数组成员不能用 = 整体赋值；double 输入 %lf、输出 %f；qsort 比较器别返回 a-b 溢出。"),

        prog("struct", 2, r"""图书库存用结构体管理：每本书有编号（int）、书名（不含空格）、库存（int）。输入 n 本书，然后执行 q 次操作：
- `1 id delta`：把编号 id 的书库存增加 delta（delta 可正可负）；若库存会变成负数，则不改动并输出 `invalid`；若找不到输出 `not found`；
- `2 id`：查询编号 id 的书，输出 `书名 库存`；找不到输出 `not found`。

要求用“结构体指针 + 函数”完成查找与修改，函数如 `Book *find(Book *arr, int n, int id)`。

输入：第一行 n（1≤n≤100）；接下来 n 行 编号 书名 库存；然后一行 q；接下来 q 行操作。
输出：按操作输出对应结果。

样例输入：
```text
3
1 C书 5
2 算法 2
3 网络 0
4
1 2 3
2 2
1 1 -9
2 9
```

样例输出：
```text
算法 5
invalid
not found
```""", r"""#include <stdio.h>

typedef struct { int id; char name[32]; int stock; } Book;

Book *find_book(Book *arr, int n, int id)
{
    for (int i = 0; i < n; i++)
        if (arr[i].id == id) return &arr[i];
    return NULL;
}

int main(void)
{
    int n, q, i;
    Book books[105];
    scanf("%d", &n);
    for (i = 0; i < n; i++)
        scanf("%d %31s %d", &books[i].id, books[i].name, &books[i].stock);
    scanf("%d", &q);
    while (q--) {
        int op, id;
        scanf("%d%d", &op, &id);
        Book *p = find_book(books, n, id);
        if (p == NULL) { printf("not found\n"); continue; }
        if (op == 1) {
            int delta;
            scanf("%d", &delta);
            if (p->stock + delta < 0) printf("invalid\n");
            else p->stock += delta;
        } else {
            printf("%s %d\n", p->name, p->stock);
        }
    }
    return 0;
}""", """**思路**：`find_book` 返回匹配元素的地址（`&arr[i]`）或 `NULL`；拿到 `Book *p` 后用 `p->stock` 读写。修改前检查库存不能为负；查询直接输出。

**易错点**：结构体指针访问成员用 `->` 不用 `.`；找不到时返回 `NULL` 并判空后再解引用；`%31s` 限制书名长度；操作 1 才继续读 delta，操作 2 不要多读；检查 `p->stock + delta < 0` 要在修改前做。""",
             "结构体指针用 ->；返回局部地址/空指针解引用是常见错误；先判空再访问。"),
    ]),

    ("matrix", [
        prog("matrix", 2, r"""输入一个 n×n 的整数方阵（1≤n≤10），输出它的转置矩阵。要求在原矩阵上原地交换完成，不额外开一个 n×n 数组。

输入：第一行 n；接下来 n 行每行 n 个整数。
输出：转置后的 n 行。

样例输入：
```text
3
1 2 3
4 5 6
7 8 9
```

样例输出：
```text
1 4 7
2 5 8
3 6 9
```""", r"""#include <stdio.h>

int main(void)
{
    int n, i, j, a[10][10];
    scanf("%d", &n);
    for (i = 0; i < n; i++)
        for (j = 0; j < n; j++) scanf("%d", &a[i][j]);
    for (i = 0; i < n; i++)
        for (j = i + 1; j < n; j++) {
            int t = a[i][j];
            a[i][j] = a[j][i];
            a[j][i] = t;
        }
    for (i = 0; i < n; i++) {
        for (j = 0; j < n; j++)
            printf("%d%c", a[i][j], j + 1 < n ? ' ' : '\n');
    }
    return 0;
}""", """**思路**：转置满足 b[i][j] = a[j][i]。对 n×n 方阵，原地只交换上三角 `(i,j)` 与 `(j,i)`（j>i），对角线不用动。

**易错点**：内层 j 必须从 `i+1` 开始，若从 0 开始会把刚交换的元素又换回去；非方阵不能原地覆盖（需另开数组）；二维数组列数要写死或按最大上限声明。""",
             "只交换上三角 j>i；非方阵需要辅助数组。"),

        prog("matrix", 3, r"""输入一个 m 行 n 列的整数矩阵（1≤m,n≤10）。鞍点定义为：该元素在所在行中是最大值，同时在所在列中是最小值。若存在多个，输出“行号最小、行号相同则列号最小”的那个；行列为 1 开始。不存在输出 `Not Found`。

输入：第一行 m、n；接下来 m 行每行 n 个整数。
输出：`row col value` 或 `Not Found`。

样例输入：
```text
3 3
1 2 3
4 5 6
7 8 9
```

样例输出：
```text
1 3 3
```

样例说明：3 在第 1 行最大、在第 3 列最小（第 3 列是 3,6,9）。注意本题样例为 1 起始行列；输出 `1 3 3` 对应 a[0][2]。
（若矩阵为 1 2 / 4 5，则行最大值 2、5 分别在列中不最小；4、5 所在列最小但行不最大：输出 `Not Found`。）""", r"""#include <stdio.h>

int main(void)
{
    int m, n, i, j, k, a[10][10];
    int found = 0, bi = -1, bj = -1;
    scanf("%d%d", &m, &n);
    for (i = 0; i < m; i++)
        for (j = 0; j < n; j++) scanf("%d", &a[i][j]);
    for (i = 0; i < m; i++) {
        for (j = 0; j < n; j++) {
            int row_max = a[i][0];
            for (k = 0; k < n; k++) if (a[i][k] > row_max) row_max = a[i][k];
            if (a[i][j] != row_max) continue;
            int col_min = a[0][j];
            for (k = 0; k < m; k++) if (a[k][j] < col_min) col_min = a[k][j];
            if (a[i][j] == col_min) {
                if (!found || i < bi || (i == bi && j < bj)) {
                    found = 1; bi = i; bj = j;
                }
            }
        }
    }
    if (found) printf("%d %d %d\n", bi + 1, bj + 1, a[bi][bj]);
    else printf("Not Found\n");
    return 0;
}""", """**思路**：数据范围很小（≤10×10），直接枚举每个位置，计算它所在行的最大值与所在列的最小值，同时满足就是鞍点。按行、列从小到大扫描，并用 `i < bi || (i == bi && j < bj)` 保证“多个鞍点取行、列最小”。

**易错点**：严格定义下鞍点可能不存在，也可能有多个（相同值/多行多列）；不能看到每行一个“行最大”就停止；行列输出从 1 开始；`a[0][j]`、`a[i][0]` 初始化列/行极值时行列范围不要写反；若定义允许非严格（并列最大/最小也算），按题目口径调整比较符号。""",
             "鞍点 = 行最大且列最小；多个时按题意取最小行列；行列别写反。"),
    ]),

    ("debug", [
        bugq("debug", r"""**Debug 挑战（建议 15 分钟）**：下面程序想统计一行字符串中大写字母、小写字母、数字字符的个数，但存在 **5 处** 问题（含编译/运行/逻辑错误）。请找出并说明如何修改，并写出输入 `Ab12 zZ!` 时的正确输出。

```c
#include <stdio.h>

int main(void)
{
    char s[200];
    int i, upper = 0, lower = 0, digit = 0;
    gets(s);
    for (i = 0; i <= strlen(s); i++) {
        if (s[i] >= 'A' || s[i] <= 'Z') upper++;
        else if (s[i] >= 'a' && s[i] <= 'z') lower++;
        else if (s[i] >= 0 && s[i] <= 9) digit++;
    }
    printf("%d %d %d\n", upper, lower, digit);
    return 0;
}
```

样例输入：
```text
Ab12 zZ!
```

期望输出：
```text
2 2 2
```""", r"""**5 处问题**
1. `gets(s);`：C11 已移除的危险函数；改为 `fgets(s, sizeof s, stdin);`（并包含 `<string.h>` 后可按需处理换行）。
2. 使用了 `strlen` 却没有 `#include <string.h>`：补头文件（或用 `s[i] != '\0'` 作为循环条件，彻底不依赖 `strlen`）。
3. 循环条件 `i <= strlen(s)` 会把字符串结束符 `'\0'` 也当作字符处理；应改为 `i < strlen(s)` 或直接判断 `s[i] != '\0' && s[i] != '\n'`。
4. 大写判断 `s[i] >= 'A' || s[i] <= 'Z'` 恒为真（几乎任何字符都满足中的一个），会把所有字符算成大写；应改为 `&&`。
5. 数字判断 `s[i] >= 0 && s[i] <= 9` 拿字符和整数比较；应改为 `s[i] >= '0' && s[i] <= '9'`。

**修正后的代码**
```c
#include <stdio.h>
#include <string.h>

int main(void)
{
    char s[200];
    int i, upper = 0, lower = 0, digit = 0;
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    for (i = 0; s[i] != '\0' && s[i] != '\n'; i++) {
        if (s[i] >= 'A' && s[i] <= 'Z') upper++;
        else if (s[i] >= 'a' && s[i] <= 'z') lower++;
        else if (s[i] >= '0' && s[i] <= '9') digit++;
    }
    printf("%d %d %d\n", upper, lower, digit);
    return 0;
}
```
样例 `Ab12 zZ!` 中：大写 A、Z 共 2 个；小写 b、z 共 2 个；数字 1、2 共 2 个；空格和 `!` 不计。输出 `2 2 2`。""", """**Debug 方法**：先逐行读题，列出程序“应该做什么”；再从输入函数、循环边界、条件表达式、类型/头文件、结束符五个方向逐项核对。

**本题考点**：`gets` 已移除、`strlen` 需要头文件、`<=` 与 `\0`、`||` 与 `&&`、字符与整数比较。""",
             "找错顺序：编译错误（头文件/拼写）→ 运行崩溃（gets/越界）→ 逻辑错误（条件/边界/类型）。"),

        bugq("debug", r"""**Debug 挑战（建议 15 分钟）**：下面程序想读入 n 个整数，输出最大值与平均值（保留两位小数），但存在 **5 处** 问题。请找出并说明如何修改，并写出输入 `4` 与 `-5 -2 -9 -3` 时的正确输出。

```c
#include <stdio.h>

double average(int a[], int n)
{
    int i, sum = 0;
    for (i = 1; i <= n; i++) sum += a[i];
    return sum / n;
}

int main(void)
{
    int n, i, a[100], max = 0;
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%f", &a[i]);
    for (i = 0; i < n; i++)
        if (a[i] < max) max = a[i];
    printf("%d %.2f\n", max, average(a, n));
    return 0;
}
```

样例输入：
```text
4
-5 -2 -9 -3
```

期望输出：
```text
-2 -4.75
```""", r"""**5 处问题**
1. `average` 中循环 `i = 1; i <= n; i++` 既漏掉 `a[0]` 又访问 `a[n]` 越界；应改为 `i = 0; i < n; i++`。
2. `return sum / n;` 是整数除法（会截断小数）；函数返回 double，应写 `(double)sum / n`（并把 sum 设为 long long 防大数溢出）。
3. `max = 0` 在数组全为负数时结果错误（最大值会错成 0）；应初始化为 `a[0]`（或在读入后设置）。
4. `scanf("%f", &a[i])` 用浮点格式读 int；应改为 `%d`。
5. `if (a[i] < max) max = a[i];` 找的是最小值；应改为 `>`。
另外 `sum` 建议用 `long long`（n 与数值较大时防溢出）。

**修正后的代码**
```c
#include <stdio.h>

double average(int a[], int n)
{
    long long sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return (double)sum / n;
}

int main(void)
{
    int n, i, a[100];
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%d", &a[i]);
    int max = a[0];
    for (i = 1; i < n; i++)
        if (a[i] > max) max = a[i];
    printf("%d %.2f\n", max, average(a, n));
    return 0;
}
```
对 `-5 -2 -9 -3`：最大值是 -2；和是 -19，平均 -19/4 = -4.75。输出 `-2 -4.75`。""", """**Debug 方法**：检查循环起点/终点与数组下标、除法两边类型、最值初值、`scanf` 格式符、比较方向。

**本题考点**：数组下标 0 起、整数除法、全负最值、`%d` 读 int、`>` 与 `<`。""",
             "平均值返回 double 也要真的做浮点除法；最大值初值用 a[0]，不要用 0。"),
    ]),
]


def build(groups):
    out = []
    labels = {m["id"]: m["name"] for m in LAB_MODULES}
    for module, qs in groups:
        for i, q in enumerate(qs, 1):
            q = dict(q)
            q["id"] = f"a-lab-{module}-{i}"
            q["moduleLabel"] = labels[module]
            out.append(q)
    return out


QUESTIONS = build(GROUPS)
