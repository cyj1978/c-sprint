# -*- coding: utf-8 -*-
"""基础综合扩展：按翁恺/PTA/CS50 公开基础题型重新命题的 12 道原创变式（以题带学）。
字段与 lab_bank 相同，全部为自评编程题；不复制任何外部题面。
"""
from lab_bank import prog


def _make(module, label, items):
    out = []
    for i, q in enumerate(items, 1):
        q = dict(q)
        q["id"] = f"a-{module}-{i}"
        q["module"] = module
        q["moduleLabel"] = label
        out.append(q)
    return out


FOUND_MODULES = [
    {"id": "io", "name": "输入输出与表达式", "desc": "整数运算、除法取余、格式化输出、浮点温度"},
    {"id": "branch", "name": "分支与逻辑", "desc": "分段函数、闰年判断、if/else 与逻辑表达式"},
    {"id": "loop", "name": "循环与枚举", "desc": "阶乘和、水仙花数、哨兵结束统计"},
    {"id": "func", "name": "函数与递归", "desc": "递归 gcd、递归正序输出数字"},
    {"id": "ptr", "name": "指针入门", "desc": "指针 swap、指针实现 strlen"},
]

_IO = _make("io", "输入输出与表达式", [
    prog("io", 1, r"""输入两个整数 a、b（b ≠ 0），依次输出它们的和、差、积、整除商、余数，用空格分隔。

输入：一行两个整数 a、b（|a|,|b| ≤ 10^4）。
输出：一行五个整数：`a+b a-b a*b a/b a%b`。

样例输入：
```text
7 3
```

样例输出：
```text
10 4 21 2 1
```""", r"""#include <stdio.h>
int main(void)
{
    int a, b;
    scanf("%d%d", &a, &b);
    printf("%d %d %d %d %d\n", a + b, a - b, a * b, a / b, a % b);
    return 0;
}""", """**思路**：C 的 `/` 对整数做整除（向零截断），`%` 取余；输出顺序一定按题目来。

**易错点**：`%` 两边必须是整数；负数整除是向零截断（如 `-7/2=-3`），余数符号随被除数；`scanf` 两个变量都要 `&`。""",
         "整数 / 与 % 的含义、scanf 的 &、输出顺序。"),
    prog("io", 1, r"""输入一个非负整数 s（表示秒数，0 ≤ s ≤ 10^9），把它换算成 `时:分:秒` 输出；分和秒不足两位时前面补 0（如 `1:02:05`）。

输入：一行一个整数 s。
输出：一行 `h:mm:ss`。

样例输入：
```text
3725
```

样例输出：
```text
1:02:05
```""", r"""#include <stdio.h>
int main(void)
{
    int s, h, m, sec;
    scanf("%d", &s);
    h = s / 3600;
    m = s % 3600 / 60;
    sec = s % 60;
    printf("%d:%02d:%02d\n", h, m, sec);
    return 0;
}""", """**思路**：1 小时 = 3600 秒，1 分钟 = 60 秒；`s/3600` 得小时，`s%3600/60` 得分钟，`s%60` 得秒。`%02d` 表示宽度 2、不足补 0。

**易错点**：分钟要用 `s % 3600 / 60`，不能直接用 `s / 60`（会得到总分钟数）；格式符 `%02d` 不是 `%2d`；s=0 时输出 `0:00:00`。""",
         "先取小时余数再除 60；%02d 补零。"),
    prog("io", 1, r"""输入一个摄氏温度 C（double），输出对应的华氏温度 F，公式 F = C × 9 / 5 + 32，保留两位小数。

输入：一行一个实数 C（−100 ≤ C ≤ 100）。
输出：一行 `F=%.2f`。

样例输入：
```text
100
```

样例输出：
```text
F=212.00
```""", r"""#include <stdio.h>
int main(void)
{
    double c, f;
    scanf("%lf", &c);
    f = c * 9.0 / 5.0 + 32.0;
    printf("F=%.2f\n", f);
    return 0;
}""", """**思路**：按公式计算，`scanf` 读 double 用 `%lf`，`printf` 输出用 `%.2f`。

**易错点**：`9 / 5` 是整数除法得 1，必须写 `9.0 / 5.0` 或 `9.0 / 5`；`scanf` 读 double 不能用 `%f`；格式 `F=` 不能少。""",
         "9/5 是整数除法；double 输入用 %lf。"),
])

_BRANCH = _make("branch", "分支与逻辑", [
    prog("branch", 1, r"""定义分段函数（x 为整数）：
- x > 0 时 f(x) = x² + 1
- x = 0 时 f(x) = 0
- x < 0 时 f(x) = −x

输入：一行一个整数 x（−10^6 ≤ x ≤ 10^6）。
输出：一行 f(x)。

样例输入：
```text
3
```

样例输出：
```text
10
```""", r"""#include <stdio.h>
int main(void)
{
    long long x;
    scanf("%lld", &x);
    if (x > 0) printf("%lld\n", x * x + 1);
    else if (x == 0) printf("0\n");
    else printf("%lld\n", -x);
    return 0;
}""", """**思路**：三分支互斥：先判 `x > 0`，再判 `x == 0`，否则就是 `x < 0`；用 `long long` 防 `x*x` 溢出 int。

**易错点**：`else if (x == 0)` 不能写成 `x = 0`（赋值）；x 为负时 `-x` 是正的；判断相等用 `==`。""",
         "if/else if/else 顺序；x==0 用 ==；x² 用 long long。"),
    prog("branch", 1, r"""输入年份 year，判断是否为闰年：能被 4 整除且不能被 100 整除，或者能被 400 整除。是闰年输出 `leap`，否则输出 `common`。

输入：一行一个整数 year（1 ≤ year ≤ 9999）。
输出：`leap` 或 `common`。

样例输入：
```text
2000
```

样例输出：
```text
leap
```""", r"""#include <stdio.h>
int main(void)
{
    int y;
    scanf("%d", &y);
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0)
        printf("leap\n");
    else
        printf("common\n");
    return 0;
}""", """**思路**：闰年规则直接翻译：`(y%4==0 && y%100!=0) || y%400==0`。1900 不是闰年（被 100 整除但不被 400 整除），2000 是闰年。

**易错点**：`y % 4 == 0` 不要写成 `y % 4`（真值相反！）；`&&` 优先级高于 `||`，但加括号更清楚；`!= 0` 不要漏。""",
         "闰年规则：4 且非 100，或 400；注意 ! 与 % 的写法。"),
])

_LOOP = _make("loop", "循环与枚举", [
    prog("loop", 1, r"""输入正整数 n（1 ≤ n ≤ 15），计算 S = 1! + 2! + 3! + … + n!。

输入：一行一个整数 n。
输出：一行 S。

样例输入：
```text
5
```

样例输出：
```text
153
```""", r"""#include <stdio.h>
int main(void)
{
    int n, i;
    long long fact = 1, sum = 0;
    scanf("%d", &n);
    for (i = 1; i <= n; i++) {
        fact *= i;       /* i! */
        sum += fact;
    }
    printf("%lld\n", sum);
    return 0;
}""", """**思路**：用同一个累乘变量 fact 依次得到 1!、2!、…、n!，每次加到 sum；比“每次从 1 重新乘到 i”快得多。

**易错点**：fact 初值 1，sum 初值 0；n=15 时 15! 约 1.3e12，sum 约 1.4e12，必须用 long long；输出 `%lld`。""",
         "用同一个 fact 递推 i!；sum/fact 初值、long long。")
    ,
    prog("loop", 2, r"""输出 100～999 中所有的水仙花数：一个三位数等于它各位数字的立方和（如 153 = 1³ + 5³ + 3³）。每行一个，升序。

输入：无。
输出：所有水仙花数，每行一个。

样例输出：
```text
153
370
371
407
```""", r"""#include <stdio.h>
int main(void)
{
    int n, a, b, c;
    for (n = 100; n <= 999; n++) {
        a = n / 100;
        b = n / 10 % 10;
        c = n % 10;
        if (a * a * a + b * b * b + c * c * c == n)
            printf("%d\n", n);
    }
    return 0;
}""", """**思路**：枚举 100～999，拆出百位 `n/100`、十位 `n/10%10`、个位 `n%10`，判断立方和是否等于原数。

**易错点**：范围是 100～999，不是 1～999；十位是 `/10%10`，不是 `/10`；输出每数一行。""",
         "拆位：百 n/100、十 n/10%10、个 n%10；范围 100..999。"),
    prog("loop", 1, r"""从键盘读入若干整数，直到读到 0 结束（0 不计入）。统计其中正数和负数的个数并输出。

输入：一行若干整数，以 0 结尾。
输出：`positive=正数个数 negative=负数个数`。

样例输入：
```text
3 -2 -7 5 0
```

样例输出：
```text
positive=2 negative=2
```""", r"""#include <stdio.h>
int main(void)
{
    int x, pos = 0, neg = 0;
    while (scanf("%d", &x) == 1 && x != 0) {
        if (x > 0) pos++;
        else if (x < 0) neg++;
    }
    printf("positive=%d negative=%d\n", pos, neg);
    return 0;
}""", """**思路**：读到 0 就停（0 既不计数也不继续后面的数字）；`scanf` 返回 1 表示成功读到整数。每个正数/负数分别累加。

**易错点**：先判断 `x != 0` 再分类，不能把 0 算进正数；循环条件顺序：先 `scanf` 成功再判断 0；样例中第一个 0 后面的数字不再读取。""",
         "while(scanf(...)==1 && x!=0)；0 不计入；正负分类。"),
])

_FUNC = _make("func", "函数与递归", [
    prog("func", 2, r"""输入两个正整数 a、b（≤ 10^9），用**递归函数**求它们的最大公约数（辗转相除法）并输出。

输入：一行两个正整数 a、b。
输出：一行 gcd(a, b)。

样例输入：
```text
18 12
```

样例输出：
```text
6
```""", r"""#include <stdio.h>
int gcd(int a, int b)
{
    if (b == 0) return a;      /* 出口 */
    return gcd(b, a % b);      /* 缩小问题 */
}
int main(void)
{
    int a, b;
    scanf("%d%d", &a, &b);
    printf("%d\n", gcd(a, b));
    return 0;
}""", """**思路**：gcd(a,b)=gcd(b,a%b)；当 b=0 时 a 就是最大公约数。每层调用都让参数变小，最终到达出口。

**易错点**：出口是 `b == 0` 返回 a，不是 `a == b`；递归调用里参数是 `(b, a % b)`，顺序不要反；a、b 是正整数，若允许 0 要按定义处理。""",
         "gcd 递归出口 b==0；调用 gcd(b, a%b)。"),
    prog("func", 2, r"""输入一个非负整数 n（0 ≤ n ≤ 10^9），用递归函数把它的每一位数字按高位到低位输出，数字之间用一个空格分隔，最后换行。例如 1234 输出 `1 2 3 4`。

输入：一行一个整数 n。
输出：各位数字，空格分隔。

样例输入：
```text
1234
```

样例输出：
```text
1 2 3 4
```""", r"""#include <stdio.h>
void print_digits(int n)
{
    if (n >= 10) {
        print_digits(n / 10);
        printf(" ");
    }
    printf("%d", n % 10);
}
int main(void)
{
    int n;
    scanf("%d", &n);
    print_digits(n);
    printf("\n");
    return 0;
}""", """**思路**：要正序输出，先递归处理高位 `n/10`，返回后再打印当前个位 `n%10`；如果 n<10 直接打印。用“递归返回后先打空格”保证数字间恰好一个空格。

**易错点**：先打印再递归会变成逆序；n=0 时不能进入递归（否则 0/10 死循环），`if (n >= 10)` 正好处理；`n` 是 int 时 1e9 安全，输出后换行。""",
         "先递归高位、再打印当前位；n<10 是隐含出口；空格只在返回后打。"),
])

_PTR = _make("ptr", "指针入门", [
    prog("ptr", 1, r"""输入两个整数 a、b，编写函数 `void swap(int *x, int *y)` 用指针交换它们的值，并在主函数输出交换后的结果。

输入：一行两个整数 a、b（|a|,|b| ≤ 10^9）。
输出：一行 `a b`（交换后）。

样例输入：
```text
3 7
```

样例输出：
```text
7 3
```""", r"""#include <stdio.h>
void swap(int *x, int *y)
{
    int t = *x;
    *x = *y;
    *y = t;
}
int main(void)
{
    int a, b;
    scanf("%d%d", &a, &b);
    swap(&a, &b);
    printf("%d %d\n", a, b);
    return 0;
}""", """**思路**：传 `&a`、`&b` 让形参指针 x、y 分别指向主函数的 a、b；`*x`、`*y` 才是所指向的变量，交换 `*x` 和 `*y` 才能改实参。

**易错点**：函数内写 `t=x; x=y; y=t;` 只交换了指针本身的副本，a、b 不变；调用要写 `swap(&a, &b)`；`*x` 不能漏星号。""",
         "交换 *x/*y 而不是 x/y；调用时传 &a、&b。"),
    prog("ptr", 1, r"""输入一个不含空格的字符串（长度 < 100），编写函数 `int my_strlen(const char *s)`，用指针遍历统计字符个数（不调用 `strlen`），在 main 中输出长度。

输入：一行一个字符串（不含空格）。
输出：一行字符串长度。

样例输入：
```text
hello
```

样例输出：
```text
5
```""", r"""#include <stdio.h>
int my_strlen(const char *s)
{
    const char *p = s;
    while (*p != '\0') p++;     /* 移动到结束符 */
    return (int)(p - s);          /* 指针相减得元素个数 */
}
int main(void)
{
    char s[105];
    scanf("%104s", s);
    printf("%d\n", my_strlen(s));
    return 0;
}""", """**思路**：p 从首地址出发，每遇到非 `'\0'` 就后移；结束时 p 指向 `'\0'`，`p - s` 就是字符个数（同一数组内指针相减合法）。

**易错点**：循环条件不能写成 `*p` 永真，必须判 `*p != '\0'`；指针相减只允许同一数组对象内；数组名传给 `const char *` 不需要写 `&`；`scanf` 用 `%104s` 防止越界。""",
         "p 走到 '\\0'；p-s 是长度；const char* 接数组名。"),
])

FOUND_QUESTIONS = _IO + _BRANCH + _LOOP + _FUNC + _PTR
