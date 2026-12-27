# C 标准库速查：头文件、函数签名与坑

> 定位：S2 阶段参考页。考试与蓝桥默认 C17；C23 新增 `bool`、`nullptr`、`constexpr`、`typeof` 等，但标准库主体仍兼容。函数原型以 ISO C / cppreference 为准；表中 `size_t` 是无符号整数类型，`printf` 用 `%zu`。

## 1. 格式符总表（`printf` / `scanf`）

| 类型 | `printf` | `scanf` 参数 | 说明 |
|---|---|---|---|
| `int` | `%d` 或 `%i` | `int *` | `%i` 按前缀识别 0x/0 |
| `unsigned` | `%u` | `unsigned *` | 无符号十进制 |
| `long` / `long long` | `%ld` / `%lld` | `long *` / `long long *` | 长度修饰符 `l`、`ll` |
| `size_t` | `%zu` | `size_t *` | 长度、sizeof 结果 |
| `double` | `%f` / `%e` / `%g` | `double *` 用 `%lf` | `printf` 的 `%f` 本身就要 double |
| `float` | `%f`（提升为 double） | `float *` 用 `%f` | `scanf` 读 float 必须 `%f` |
| `char` | `%c` | `char *` | `%c` 读字符不跳过空白，前面加空格可跳过 |
| 字符串 | `%s` | `char *`（数组名） | 读到空白为止；目标要留 `'\0'` |
| 指针 | `%p` | `void **`（一般少用） | 打印地址，实现相关格式 |
| 百分号 | `%%` | — | 输出一个 `%` |

宽度与精度：`%5d` 右对齐宽 5、`%-5d` 左对齐、`%05d` 前导零、`%.2f` 保留两位、`%8.3f` 总宽 8 三位小数；`scanf("%*d")` 表示读入但丢弃。**`%n` 会写已输出字符数，有安全风险，现代库常禁用。**

```c
int n; double d; char name[20];
scanf("%d %lf %19s", &n, &d, name);   /* 限制字符串宽度，防越界 */
printf("%d %.2f %s\n", n, d, name);
```

**`scanf` 返回成功读入的项数**，不是字符数；读到末尾/失败返回 `EOF`。多组输入常用 `while (scanf("%d", &n) == 1) { ... }`。`printf` 返回输出的字符数，负值表示错误。

## 2. `<stdio.h>`：输入输出与文件

| 函数 | 原型/要点 |
|---|---|
| `printf` / `fprintf` / `sprintf` / `snprintf` | `int snprintf(char *dst, size_t n, const char *fmt, ...);` 写字符串优先 `snprintf`，返回“想写的长度”，可能 ≥ n（被截断） |
| `scanf` / `fscanf` / `sscanf` | `int sscanf(const char *src, const char *fmt, ...);` 从字符串解析，很耐用 |
| `getchar` / `putchar` | `int getchar(void);` 返回字符或 `EOF`；**必须用 int 接**，才能区分 `EOF` 与字节 0xFF |
| `fgets` / `fputs` | `char *fgets(char *s, int n, FILE *stream);` 最多读 n-1 个字符，保留换行，失败返回 `NULL`；`gets` 已在 C11 移除 |
| `fopen` / `fclose` | `FILE *fopen(const char *name, const char *mode);` 模式 `"r" "w" "a" "r+" "w+" "a+"`，可加 `b`；失败返回 `NULL`，必须判空 |
| `fread` / `fwrite` | `size_t fread(void *ptr, size_t size, size_t nmemb, FILE *stream);` 返回实际读写的元素个数 |
| `fgetc` / `fputc` | `int fgetc(FILE *stream);` 逐字符；循环写法 `while ((c = fgetc(fp)) != EOF)` |
| `fseek` / `ftell` / `rewind` | `int fseek(FILE *stream, long offset, int whence);` `SEEK_SET/CUR/END`；`ftell` 返回 long |
| `feof` / `ferror` / `clearerr` | `feof` 在尝试读到末尾**之后**才为真；循环应判断读函数返回值，不要写 `while (!feof(fp))` |
| `perror` | `void perror(const char *s);` 按 `errno` 输出错误信息 |

```c
FILE *fp = fopen("data.txt", "r");
if (fp == NULL) { perror("data.txt"); return 1; }
char line[128];
while (fgets(line, sizeof line, fp) != NULL) {
    line[strcspn(line, "\n")] = '\0';   /* 去掉换行 */
    puts(line);
}
if (ferror(fp)) { /* 读出错 */ }
fclose(fp);
```

**三个流**：`stdin`、`stdout`、`stderr`；`stderr` 无缓冲，适合报错；`fflush(stdout)` 可强制刷新输出（交互/调试用），不要用 `fflush(stdin)`（未定义）。文件打开失败时不要 `fclose(NULL)`（UB）；`fclose` 成功返回 0。

## 3. `<stdlib.h>`：内存、转换、随机、排序、退出

| 函数 | 要点 |
|---|---|
| `malloc` / `calloc` / `realloc` / `free` | 原型返回 `void *`；C 中不必强转但 C++ 需要；`malloc` 不初始化，`calloc` 清零；`realloc` 失败返回 `NULL` 且原块仍在（先存临时指针）；`free(NULL)` 合法；释放后置 `NULL` 防悬空 |
| 乘法溢出 | `malloc(n * sizeof(int))` 前确认 `n <= SIZE_MAX / sizeof(int)`；C23 有 `calloc` 检查等，竞赛/工程可自己判断 |
| `atoi` / `atol` / `atof` | 出错不报错，不推荐；优先 `strtol/strtoul/strtoll/strtod`，能看 `endptr` 与 `errno` |
| `strtol` | `long strtol(const char *s, char **end, int base);` base=0 自动识别 0x/0 前缀；`end == s` 表示没转换成功 |
| `rand` / `srand` | `int rand(void); void srand(unsigned seed);` 质量差、范围 `0..RAND_MAX`；只用于小练习，不要用于密码/仿真；`srand((unsigned)time(NULL))` 每次运行不同 |
| `qsort` | `void qsort(void *base, size_t n, size_t size, int (*cmp)(const void *, const void *));` 比较器返回负数/0/正数；防溢出用 `(a > b) - (a < b)`，不要写 `a - b` |
| `bsearch` | 有序数组二分；找不到返回 `NULL` |
| `abs` / `labs` / `llabs` | `abs(INT_MIN)` 是 UB（无法用 int 表示正数） |
| `exit` / `abort` / `atexit` | `exit` 正常终止、刷新缓冲、调用 atexit 注册函数；`abort` 异常终止；`EXIT_SUCCESS/FAILURE` |

```c
int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}
int a[5] = {4, 1, 3, 2, 5};
qsort(a, 5, sizeof a[0], cmp_int);
```

## 4. `<string.h>`：字符串与内存

| 函数 | 要点 |
|---|---|
| `strlen` | 不含 `'\0'`；必须存在结束符；返回 `size_t` |
| `strcpy` / `strncpy` | 目标必须够大；`strncpy` 若源长度 ≥ n 不会补 `'\0'`，手动补 |
| `strcat` / `strncat` | 目标末尾要有空间；`strncat` 最多追加 n 个字符并补 `'\0'` |
| `strcmp` / `strncmp` | 逐字符按 `unsigned char` 比较；返回负/0/正；不要写 `strcmp(a,b) == 1` |
| `strchr` / `strrchr` / `strstr` | 查字符/最后一次出现/子串；找不到返回 `NULL`；`strchr(s, '\0')` 返回指向结束符 |
| `strspn` / `strcspn` / `strpbrk` | 字符集合匹配；`strcspn(s, "\n")` 常用于去换行 |
| `strtok` | 会修改原字符串、使用静态状态，**不可重入/非线程安全**；需要保留原串先复制；替代 `strtok_r`（POSIX）或手写 |
| `memcpy` / `memmove` / `memset` / `memcmp` | 按字节操作；**重叠区域用 `memmove`**；`memset` 只能按字节填，`memset(a, 1, sizeof a)` 不是把 int 设为 1 |
| `memcpy` 大小 | `n * sizeof *p`，注意 `sizeof` 的是元素还是指针 |

```c
char s[20] = "ab";
strcat(s, "cd");              /* "abcd" */
strcpy(s, "xy");              /* "xy"；后面旧字符还在内存中，但不在字符串内 */
printf("%s %zu\n", s, strlen(s));  /* xy 2 */
```

**`memcpy` 的经典坑**：`int *p = malloc(n * sizeof(*p)); memcpy(p, q, n * sizeof(*p));`；写 `sizeof(p)` 只复制一个指针大小（通常 8 字节），不是整个数组。

## 5. `<ctype.h>`：字符分类与转换

`isalpha`、`isdigit`、`isalnum`、`isspace`、`isupper`、`islower`、`ispunct`、`isxdigit`、`iscntrl`、`isprint`；`toupper`、`tolower`。参数是 `int`（可传 `EOF`）；**传 `char` 时先转 `(unsigned char)`**，否则负值（非 ASCII）可能 UB。

```c
for (int i = 0; s[i] != '\0'; i++)
    if (isdigit((unsigned char)s[i])) digits++;
```

不要自己写 `isupper(ch)` 的宏版本参数带副作用（标准允许宏）；`toupper` 只对字母有定义，其他字符原样返回。

## 6. `<math.h>` 与浮点

- `sqrt`、`pow`、`fabs`、`floor`、`ceil`、`round`、`fmod`、`sin/cos/tan`、`asin/acos/atan/atan2`、`log/log10/log2`、`exp`；单精度变体带 `f` 后缀（`sqrtf`）。
- 本机 gcc 链接数学库需 `-lm`（放在源文件后）；浏览器真编译引擎已自动链接。
- 浮点不要直接用 `==` 比较；判断相等用 `fabs(a - b) <= 1e-9 * max(1, fabs(a))` 或题目要求的误差。`isnan`/`isinf` 是宏，返回非 0 表示真。
- 特殊常量：`INFINITY`、`NAN`、`HUGE_VAL`（C99，`<math.h>`）；整数用 `INT_MAX` 等，不用魔法数 2147483647。

## 7. 固定宽度、布尔、边界与错误

| 头文件 | 内容 | 典型用法 |
|---|---|---|
| `<stdint.h>` | `int8_t/uint8_t/.../int64_t/uint64_t`、`intptr_t/uintptr_t`、`intmax_t`、`INT32_MAX/UINT32_MAX` | 寄存器、协议、位运算、跨平台明确宽度 |
| `<inttypes.h>` | `PRId32/PRIu32/PRId64/PRIu64` 格式宏 | `printf("%" PRId64 "\n", x);` |
| `<stdbool.h>` | `bool`、`true`、`false`（C23 起为关键字；C17 用宏） | 函数返回是否成功 |
| `<stddef.h>` | `size_t`、`ptrdiff_t`、`NULL`、`offsetof` | 结构体成员偏移：`offsetof(struct S, field)` |
| `<limits.h>` | `CHAR_BIT`、`INT_MAX/INT_MIN`、`LONG_MAX`、`UCHAR_MAX` | 防溢出边界判断；`int` 至少 16 位，不保证 32 位 |
| `<float.h>` | `FLT_MAX`、`DBL_MAX`、`DBL_EPSILON`、`DBL_DIG` | 浮点范围与精度 |
| `<assert.h>` | `assert(expr)`；定义 `NDEBUG` 后失效 | 只查程序内部不变量，不校验用户输入；**不要写副作用**如 `assert(scanf(...) == 1)` |
| `<errno.h>` | `errno`、`EDOM`、`ERANGE` | 库函数失败原因；调用前设 0，成功后也可能被改 |
| `<time.h>` | `time_t`、`clock_t`、`time()`、`difftime()`、`localtime()`、`strftime()` | `localtime` 返回静态对象，不线程安全；`clock()` 算 CPU 时间 |
| `<stdarg.h>` | `va_list`、`va_start`、`va_arg`、`va_end` | 写可变参数函数，必须有已命名参数与结束方式 |
| `<signal.h>` | `signal()`、`raise()`、`SIGINT/SIGSEGV` | 信号处理函数里只做极少数异步信号安全操作 |
| `<stdatomic.h>` / `<threads.h>` | C11 可选原子与线程 | 先学 POSIX 线程/操作系统再回看；单线程考试不考 |

**`void *` 与函数指针**：`void *` 可与其他对象指针自由转换，但不能解引用、不能直接算术（标准 C）；函数指针不能转 `void *` 后调用。`NULL` 在 C 中常为 `((void *)0)` 或 `0`，C23 起有 `nullptr`；不要用 `NULL` 当整数 0 参与算术或 `printf("%d", NULL)`。

## 8. 必背易错清单

- `scanf` 普通变量漏 `&`；字符数组名不带 `&`；`double` 用 `%f` 读（应 `%lf`）；`float` 用 `%lf` 读（应 `%f`）。
- `while (!feof(fp))` 多处理一行；应检查 `fgets`/`fread`/`fscanf` 返回值。
- `gets`、`fflush(stdin)`、`strcpy` 到不够大的数组：禁用/危险。
- `strlen` 求长度必须遇到 `'\0'`；`char s[3]="abc"` 没有结束符。
- `sizeof(数组)` 与 `sizeof(指针)`；函数形参 `int a[]` 内 `sizeof(a)` 是指针大小。
- `qsort` 比较器用 `a-b` 可能溢出；返回 0/正/负必须正确。
- `malloc` 失败不判空；`realloc` 失败覆盖原指针；`free` 后继续写；重复 `free`。
- `memset` 按字节赋值；`memcpy` 处理重叠区域；`strtok` 改原串。
- `rand()` 质量低、可预测；不要用于加密、蒙特卡洛高精度或需要独立随机的场景。
- `isdigit(ch)` 传负 `char` 可能 UB；先转 `(unsigned char)`。

## 9. 自测（先做再看答案）

1. `char s[] = "abc";` 则 `sizeof(s)`、`strlen(s)` 各是多少？`char *p = s;` 后 `sizeof(p)` 在 64 位下是多少？
2. `int n = 3; printf("%d %lf\n", n, 3.5);` 有什么问题？`scanf("%lf", &n)` 呢？
3. `qsort` 比较 `int` 升序，比较器写成 `return *(int *)b - *(int *)a;` 对吗？
4. `char s[10] = "ab"; strcat(s, "cd"); strncpy(s, "xyz", 2); printf("%s\n", s);` 输出是什么？安全吗？
5. 解释 `while (fgets(buf, sizeof buf, fp) != NULL)` 为什么优于 `while (!feof(fp)) { fgets(...); puts(buf); }`。

**答案**：1. `sizeof(s)=4`、`strlen=3`、64 位 `sizeof(p)=8`。2. `%d` 对 int 没问题，`%lf` 在 `printf` 里与 `%f` 等价，3.5 正确；但 `scanf("%lf", &n)` 把 8 字节写进 4 字节 int，越界 UB，应读 `double`。3. 不对，那是降序且可能溢出；升序用 `(x > y) - (x < y)`。4. `strcat` 后 `"abcd"`；`strncpy(s, "xyz", 2)` 只复制 `x`、`y` 且不补结束符，之后 `s` 变成 `"xycd"`；安全但语义常被误解，需手动补 `'\0'`。5. 后者在读到文件末尾后 `feof` 才置位，最后一行会被重复处理或处理未初始化缓冲区；前者在每次读失败或 EOF 后立即停止。
