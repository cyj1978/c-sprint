# -*- coding: utf-8 -*-
"""算法题库（蓝桥 C/C++ 方向，首批 20 题）：10 个模块 × 2 题。
每题含题意/输入输出/样例/思路/复杂度/C17 参考代码/易错点；全部为原创改写题面。
"""
ALG_MODULES = [
    {"id": "sim", "name": "模拟与枚举", "desc": "循环、边界、公式与数位处理"},
    {"id": "sort", "name": "排序与双指针", "desc": "qsort、结构体排序、有序数组去重"},
    {"id": "prefix", "name": "前缀和与差分", "desc": "区间和查询、区间加还原"},
    {"id": "binary", "name": "二分", "desc": "lower_bound、二分答案"},
    {"id": "greedy", "name": "贪心", "desc": "区间调度、按右端点排序"},
    {"id": "search", "name": "搜索", "desc": "DFS 回溯、BFS 连通块"},
    {"id": "dp", "name": "动态规划", "desc": "0-1 背包、最大子段和"},
    {"id": "dsu", "name": "并查集", "desc": "路径压缩、按秩合并、连通性"},
    {"id": "graph", "name": "图论最短路", "desc": "Dijkstra、非负边权"},
    {"id": "math", "name": "数论与快速幂", "desc": "素数筛、模运算、快速幂"},
]


def prog(module, diff, stem, code, explain, pitfall=""):
    return {
        "module": module, "style": "编程", "type": "self", "difficulty": diff,
        "stem": stem.strip(), "answer": "```c\n" + code.strip() + "\n```",
        "explain": explain.strip(), "pitfall": pitfall.strip(),
    }


def readq(module, diff, stem, output, explain, pitfall=""):
    return {
        "module": module, "style": "读程序", "type": "self", "difficulty": diff,
        "stem": stem.strip(), "answer": "```text\n" + output.strip() + "\n```",
        "explain": explain.strip(), "pitfall": pitfall.strip(),
    }


def choice(module, diff, stem, options, ans, explain, pitfall=""):
    return {
        "module": module, "style": "单选", "type": "choice", "difficulty": diff,
        "stem": stem.strip(), "options": options, "answer_index": ans,
        "explain": explain.strip(), "pitfall": pitfall.strip(),
    }


GROUPS = [
    ("sim", [
        prog("sim", 1, r"""统计 1～n 中“能被 3 或 5 整除、但不能被 15 整除”的整数个数。

输入：一行一个正整数 n（1 ≤ n ≤ 10^7）。
输出：一行，满足条件的整数个数。

样例输入：
```text
15
```

样例输出：
```text
6
```""", r"""#include <stdio.h>
int main(void)
{
    long long n;
    scanf("%lld", &n);
    long long ans = n / 3 + n / 5 - 2 * (n / 15);
    printf("%lld\n", ans);
    return 0;
}""", """**思路**：能被 3 或 5 整除的数有 n/3 + n/5 - n/15 个；其中 15 的倍数 n/15 个要排除，所以答案是 `n/3 + n/5 - 2*(n/15)`。

**复杂度**：O(1) 时间，O(1) 空间；也可以写 O(n) 枚举，适合 n 较小或用来对拍。

**易错点**：`15` 的倍数被“容斥”计算了一次，又需要排除一次，因此系数是 `-2`；n 较大时答案可能超过 int，用 `long long`。""",
             "先算“3 或 5”的并集，再减去 15 的倍数；不要把 `- n/15` 只减一次。"),

        prog("sim", 1, r"""给定一个非负整数 n，输出把它的十进制各位数字反转后得到的整数，反转后去掉前导零。

输入：一行一个整数 n（0 ≤ n ≤ 10^9）。
输出：反转后的整数。

样例输入：
```text
1200
```

样例输出：
```text
21
```""", r"""#include <stdio.h>
int main(void)
{
    long long n, rev = 0;
    scanf("%lld", &n);
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    printf("%lld\n", rev);
    return 0;
}""", """**思路**：不断取个位 `n % 10` 拼到结果末尾，再 `n /= 10` 去掉个位；n 为 0 时循环不执行，输出 0，正好处理边界。

**复杂度**：O(log10 n) 时间，O(1) 空间。

**易错点**：用 `long long` 防反转后溢出；不要用字符串或数组才能做；输入 0 时不要输出空。""",
             "`rev = rev * 10 + n % 10` 要在 `n /= 10` 之前；n=0 单独成立。"),
    ]),

    ("sort", [
        prog("sort", 2, r"""输入 n 名学生的姓名、语文成绩、数学成绩，按“总分从高到低”排序；总分相同按姓名字典序升序。输出排序后的姓名与总分。

输入：第一行 n（1 ≤ n ≤ 1000），接下来 n 行：姓名（不含空格，长度 < 24）、语文、数学（0～100）。
输出：n 行，每行“姓名 总分”。

样例输入：
```text
3
Li 90 80
Zhao 85 85
Chen 100 70
```

样例输出：
```text
Chen 170
Li 170
Zhao 170
```""", r"""#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char name[24];
    int chinese, math, total;
} Student;

int cmp(const void *a, const void *b)
{
    const Student *x = (const Student *)a;
    const Student *y = (const Student *)b;
    if (x->total != y->total)
        return (y->total > x->total) - (y->total < x->total); /* 总分降序 */
    return strcmp(x->name, y->name);                           /* 姓名升序 */
}

int main(void)
{
    int n, i;
    Student s[1005];
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%s %d %d", s[i].name, &s[i].chinese, &s[i].math);
        s[i].total = s[i].chinese + s[i].math;
    }
    qsort(s, n, sizeof(s[0]), cmp);
    for (i = 0; i < n; i++)
        printf("%s %d\n", s[i].name, s[i].total);
    return 0;
}""", """**思路**：把学生信息放进结构体，用 `qsort` 和多关键字比较器：先比总分，再比姓名。比较器返回负数表示 a 应排在 b 前。

**复杂度**：排序 O(n log n)，比较器每次 O(1)（姓名长度有限）。

**易错点**：分数比较不要写 `x->total - y->total` 再取反来降序，极端值可能溢出，用布尔相减 `(y>x)-(y<x)` 更稳；`strcmp` 是升序，若想姓名降序要取反。""",
             "总分降序是 `(y->total > x->total) - (y->total < x->total)`，不要写反。"),

        prog("sort", 2, r"""给定一个非递减（升序）整数数组，原地去除重复元素，使每个值只出现一次，并输出去重后的数组与元素个数。

输入：第一行 n（1 ≤ n ≤ 10^5），第二行 n 个升序整数（−10^9 ≤ a[i] ≤ 10^9）。
输出：第一行去重后个数 k；第二行 k 个去重后的数，空格分隔。

样例输入：
```text
7
1 1 2 2 3 5 5
```

样例输出：
```text
4
1 2 3 5
```""", r"""#include <stdio.h>
static int a[100005];

int main(void)
{
    int n, i, k = 0;
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%d", &a[i]);
    for (i = 0; i < n; i++) {
        if (i == 0 || a[i] != a[i - 1])
            a[k++] = a[i];
    }
    printf("%d\n", k);
    for (i = 0; i < k; i++)
        printf("%d%c", a[i], i + 1 < k ? ' ' : '\n');
    return 0;
}""", """**思路**：数组已有序，重复值必然相邻。用慢指针 `k` 指向下一个不重复元素的写入位置，快指针 `i` 扫描原数组；遇到新值就写入 `a[k++]`。

**复杂度**：O(n) 时间，O(1) 额外空间（原地修改）。

**易错点**：`i == 0` 要单独处理，否则访问 `a[-1]`；不要在循环里一边删除一边改变原数组长度；大数组放全局/静态，避免栈溢出。""",
             "有序数组去重是快慢指针；无序数组要去重需先排序或哈希。"),
    ]),

    ("prefix", [
        prog("prefix", 2, r"""给定长度为 n 的整数数组，回答 q 次询问：每次问区间 [l, r] 的元素之和（下标从 1 开始）。

输入：第一行 n、q（1 ≤ n, q ≤ 10^5）；第二行 n 个整数（|a[i]| ≤ 10^9）；接下来 q 行每行 l、r（1 ≤ l ≤ r ≤ n）。
输出：每个询问一行，区间和。

样例输入：
```text
5 2
1 2 3 4 5
2 4
1 5
```

样例输出：
```text
9
15
```""", r"""#include <stdio.h>
static long long pref[100005];

int main(void)
{
    int n, q, i, l, r;
    scanf("%d%d", &n, &q);
    for (i = 1; i <= n; i++) {
        long long x;
        scanf("%lld", &x);
        pref[i] = pref[i - 1] + x;
    }
    while (q--) {
        scanf("%d%d", &l, &r);
        printf("%lld\n", pref[r] - pref[l - 1]);
    }
    return 0;
}""", """**思路**：预处理前缀和 `pref[i] = pref[i-1] + a[i]`，则区间 [l, r] 和为 `pref[r] - pref[l-1]`；每个询问 O(1)。

**复杂度**：预处理 O(n)，每次询问 O(1)，总计 O(n + q)；空间 O(n)。

**易错点**：下标从 1 开始最省心，`pref[0] = 0`；区间和可能超过 int（5×10^13 量级），用 `long long`；l=1 时 `l-1=0` 合法。""",
             "查询 [l,r] 是 `pref[r] - pref[l-1]`，不是 `pref[r] - pref[l]`。"),

        prog("prefix", 2, r"""有一个长度为 n、初始全为 0 的数组。执行 m 次操作，每次把区间 [l, r] 的每个元素都加上 v。输出所有操作完成后的数组。

输入：第一行 n、m（1 ≤ n, m ≤ 10^5）；接下来 m 行每行 l、r、v（1 ≤ l ≤ r ≤ n，|v| ≤ 10^9）。
输出：一行 n 个整数，空格分隔。

样例输入：
```text
5 3
1 3 1
2 4 2
3 5 3
```

样例输出：
```text
1 3 6 5 3
```""", r"""#include <stdio.h>
static long long diff[100005];

int main(void)
{
    int n, m, i, l, r;
    long long v, cur = 0;
    scanf("%d%d", &n, &m);
    while (m--) {
        scanf("%d%d%lld", &l, &r, &v);
        diff[l] += v;
        diff[r + 1] -= v;
    }
    for (i = 1; i <= n; i++) {
        cur += diff[i];
        printf("%lld%c", cur, i < n ? ' ' : '\n');
    }
    return 0;
}""", """**思路**：差分数组 `diff`：区间 [l, r] 加 v，等价于 `diff[l] += v; diff[r+1] -= v;`；最后对 `diff` 求前缀和还原每个位置的值。

**复杂度**：每次修改 O(1)，还原 O(n)，总计 O(n + m)；空间 O(n)。

**易错点**：diff 数组要开 n+2，防止 `r+1 = n+1` 越界；v 可能是负数，用 `long long`；还原时用累加变量 `cur`，不要漏掉 `diff[i]`。""",
             "差分是 `diff[l]+=v; diff[r+1]-=v`，最后求前缀和；不要把区间加写成循环。"),
    ]),

    ("binary", [
        readq("binary", 2, r"""阅读程序，写出输出结果（数组下标从 0 开始）：

```c
#include <stdio.h>

int lower_bound(int a[], int n, int x)
{
    int l = 0, r = n;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] >= x) r = mid;
        else l = mid + 1;
    }
    return l;
}

int main(void)
{
    int a[7] = {1, 3, 5, 7, 9, 11, 13};
    printf("%d %d\n", lower_bound(a, 7, 7), lower_bound(a, 7, 8));
    return 0;
}
```""", "3 4", """**思路**：`lower_bound` 返回“第一个 ≥ x 的位置”，不存在返回 n。数组 [1,3,5,7,9,11,13] 中第一个 ≥7 的是下标 3；第一个 ≥8 的是 9，下标 4。

**易错点**：区间写成 `[l, r)` 时，循环条件是 `l < r`，更新是 `r = mid` 或 `l = mid + 1`；不要混用 `[l, r]` 的 `l = mid + 1 / r = mid - 1` 写法。""",
             "答案区间的定义决定循环条件与 mid 取法，三者必须配套。"),

        prog("binary", 2, r"""有 n 根绳子，第 i 根长度为 a[i]。要切出 k 段长度相同的整数长度绳子（剩余部分可丢弃），问每段最大能有多长。

输入：第一行 n、k（1 ≤ n ≤ 10^4，1 ≤ k ≤ 10^5）；第二行 n 个整数 a[i]（1 ≤ a[i] ≤ 10^9）。
输出：一个整数，最大长度（无法切出时输出 0）。

样例输入：
```text
4 11
802 743 457 539
```

样例输出：
```text
200
```""", r"""#include <stdio.h>
static long long a[10005];

int main(void)
{
    int n, k, i;
    long long maxlen = 0;
    scanf("%d%d", &n, &k);
    for (i = 0; i < n; i++) {
        scanf("%lld", &a[i]);
        if (a[i] > maxlen) maxlen = a[i];
    }
    long long lo = 0, hi = maxlen;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2; /* 上取整，避免死循环 */
        long long cnt = 0;
        for (i = 0; i < n; i++) cnt += a[i] / mid;
        if (cnt >= k) lo = mid;
        else hi = mid - 1;
    }
    printf("%lld\n", lo);
    return 0;
}""", """**思路**：答案具有单调性：能切出长度 x 的 k 段，则任意更短长度也可以。二分答案 `mid`，判断 `sum(a[i] / mid) >= k`；可行就尝试更长，不可行就缩短。

**复杂度**：二分 O(log(max a)) 次，每次 O(n)，总 O(n log V)，V 为最长绳子长度。

**易错点**：这是“求最大可行值”，mid 要上取整 `lo + (hi - lo + 1) / 2`，否则 lo+1=hi 时可能死循环；`cnt` 用 long long；若 k 大于总可切段数，答案自然为 0，二分会返回 0。""",
             "最大化答案用上取整 mid；最小化答案常用下取整 mid，两者不能混。"),
    ]),

    ("greedy", [
        prog("greedy", 2, r"""给定 n 个会议，每个会议有开始时间 l 和结束时间 r。一个人最多能参加多少个会议？要求参加的两个会议时间不重叠（上一场结束时间 ≤ 下一场开始时间即可）。

输入：第一行 n（1 ≤ n ≤ 10^5）；接下来 n 行每行 l、r（0 ≤ l ≤ r ≤ 10^9）。
输出：最多能参加的会议数。

样例输入：
```text
4
1 3
2 4
3 5
5 7
```

样例输出：
```text
3
```""", r"""#include <stdio.h>
#include <stdlib.h>

typedef struct { long long l, r; } Seg;

int cmp(const void *a, const void *b)
{
    const Seg *x = (const Seg *)a;
    const Seg *y = (const Seg *)b;
    if (x->r != y->r) return (x->r > y->r) - (x->r < y->r);
    return (x->l > y->l) - (x->l < y->l);
}

int main(void)
{
    int n, i, cnt = 0;
    long long last = -1;
    static Seg s[100005];
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%lld%lld", &s[i].l, &s[i].r);
    qsort(s, n, sizeof(s[0]), cmp);
    for (i = 0; i < n; i++) {
        if (s[i].l >= last) {
            cnt++;
            last = s[i].r;
        }
    }
    printf("%d\n", cnt);
    return 0;
}""", """**思路**：按结束时间从早到晚排序，每次选“开始时间不早于上一场结束时间”的会议。越早结束，给后面留下的时间越多，所以贪心正确。

**复杂度**：排序 O(n log n)，扫描 O(n)，总 O(n log n)。

**易错点**：按“开始时间最早”或“持续时间最短”贪心都不对；初始 `last` 要小于等于最小开始时间（题目 l≥0 用 -1 可以）；若题目规定“结束时间必须严格小于下一场开始”，把 `>=` 改成 `>`。""",
             "区间调度按右端点升序；判断 `s[i].l >= last` 的边界要按题意取等。"),

        choice("greedy", 1, r"""会议安排问题：n 个会议各有开始时间 l 和结束时间 r，最多参加多少个互不重叠的会议。下列贪心策略通常正确的是（ ）。""",
               ["按开始时间从早到晚选", "按结束时间从早到晚选，每次选与已选会议不冲突的最早结束会议", "按持续时间从长到短选", "按开始时间从晚到晚选"], 1,
               "按结束时间升序，每次选择开始时间不早于上一场结束时间的会议，能给后续留下最多时间；这是区间调度的经典贪心。", "按开始时间或时长贪心都可能错过更优解。"),
    ]),

    ("search", [
        prog("search", 2, r"""输入 n，按字典序输出 1～n 的所有全排列，每行一个排列，数字之间用一个空格分隔。

输入：一行一个整数 n（1 ≤ n ≤ 8）。
输出：共 n! 行，每行 n 个整数。

样例输入：
```text
3
```

样例输出：
```text
1 2 3
1 3 2
2 1 3
2 3 1
3 1 2
3 2 1
```""", r"""#include <stdio.h>

int n, used[10], path[10];

void dfs(int d)
{
    if (d == n) {
        for (int i = 0; i < n; i++)
            printf("%d%c", path[i], i + 1 < n ? ' ' : '\n');
        return;
    }
    for (int v = 1; v <= n; v++) {
        if (used[v]) continue;
        used[v] = 1;
        path[d] = v;
        dfs(d + 1);
        used[v] = 0;          /* 回溯：撤销选择 */
    }
}
int main(void)
{
    scanf("%d", &n);
    dfs(0);
    return 0;
}""", """**思路**：第 d 层决定第 d 个位置放哪个数。枚举 1～n，选未使用的数 → 标记 → 递归下一层 → 返回后撤销标记。由于每层从小到大枚举，输出正好是字典序。

**复杂度**：叶子 n! 个，每个叶子输出 O(n)，总 O(n·n!)；递归深度 O(n)。

**易错点**：忘记 `used[v] = 0` 回溯会导致后面的排列缺少数字；n 较大时 n! 增长极快，n≤8 才适合；每行末尾不能用多余空格（在线评测常严格比较）。""",
             "回溯三件套：标记、递归、撤销；顺序对了自然字典序。"),

        prog("search", 2, r"""给定 n 行 m 列的网格，'#' 表示陆地，'.' 表示水。上下左右相邻的 '#' 属于同一个连通块，问陆地连通块的数量。

输入：第一行 n、m（1 ≤ n, m ≤ 1000）；接下来 n 行，每行一个长度为 m 的字符串（只含 '#' 与 '.'）。
输出：连通块个数。

样例输入：
```text
4 5
###..
#.#..
..###
....#
```

样例输出：
```text
1
```""", r"""#include <stdio.h>

#define MAXN 1005
static char g[MAXN][MAXN];
static int qx[MAXN * MAXN], qy[MAXN * MAXN];
static int dx[4] = {1, -1, 0, 0};
static int dy[4] = {0, 0, 1, -1};

int main(void)
{
    int n, m, i, j, cnt = 0;
    scanf("%d%d", &n, &m);
    for (i = 0; i < n; i++) scanf("%s", g[i]);
    for (i = 0; i < n; i++) {
        for (j = 0; j < m; j++) {
            if (g[i][j] != '#') continue;
            int head = 0, tail = 0;
            cnt++;
            g[i][j] = '.';
            qx[tail] = i; qy[tail] = j; tail++;
            while (head < tail) {
                int x = qx[head], y = qy[head];
                head++;
                for (int k = 0; k < 4; k++) {
                    int nx = x + dx[k], ny = y + dy[k];
                    if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
                    if (g[nx][ny] != '#') continue;
                    g[nx][ny] = '.';
                    qx[tail] = nx; qy[tail] = ny; tail++;
                }
            }
        }
    }
    printf("%d\n", cnt);
    return 0;
}""", """**思路**：扫描网格，遇到一个未访问的 '#' 就说明发现新连通块，计数加一，并从该点 BFS 把整个连通块的 '#' 标记为 '.'（已访问）。每个格子最多入队一次。

**复杂度**：O(n·m) 时间与空间。

**易错点**：入队时就标记已访问，不能等出队，否则同一格可能被重复入队；大数组放全局/静态避免栈溢出；n、m 最多 1000 时队列长度上限是 n·m。""",
             "BFS 要在入队时标记 visited；四个方向可用 dx/dy 数组减少重复代码。"),
    ]),

    ("dp", [
        prog("dp", 2, r"""0-1 背包：有 n 件物品，第 i 件重量 w[i]、价值 v[i]。背包容量为 m，每件物品最多选一次，求能装入的最大总价值。

输入：第一行 n、m（1 ≤ n ≤ 100，1 ≤ m ≤ 10000）；接下来 n 行每行 w[i]、v[i]（1 ≤ w[i] ≤ m，0 ≤ v[i] ≤ 10^4）。
输出：最大总价值。

样例输入：
```text
4 5
1 2
2 4
3 4
4 5
```

样例输出：
```text
8
```""", r"""#include <stdio.h>
static int dp[10005];

int main(void)
{
    int n, m, i, j;
    scanf("%d%d", &n, &m);
    for (i = 0; i < n; i++) {
        int w, v;
        scanf("%d%d", &w, &v);
        for (j = m; j >= w; j--) {
            int cand = dp[j - w] + v;
            if (cand > dp[j]) dp[j] = cand;
        }
    }
    printf("%d\n", dp[m]);
    return 0;
}""", """**思路**：`dp[j]` 表示容量不超过 j 时的最大价值。逐件考虑物品，每件物品要么不选（`dp[j]`），要么选（`dp[j-w] + v`）。一维写法中 j 必须从 m 倒序到 w，保证每件物品只用一次。

**复杂度**：O(n·m) 时间，O(m) 空间。

**易错点**：j 写成正序会变成完全背包（同一件可重复选）；容量为 0 时价值为 0；价值和可能超过 int 时用 long long。""",
             "0-1 背包一维写法：容量倒序；完全背包容量正序。"),

        readq("dp", 2, r"""阅读程序，写出输出结果：

```c
#include <stdio.h>

int main(void)
{
    int a[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int n = sizeof(a) / sizeof(a[0]), i;
    int cur = a[0], best = a[0];
    for (i = 1; i < n; i++) {
        cur = (cur > 0) ? cur + a[i] : a[i];
        if (cur > best) best = cur;
    }
    printf("%d\n", best);
    return 0;
}
```""", "6", """**思路**：这是最大连续子段和的线性 DP：`cur` 表示以当前元素结尾的最大子段和。若前一段和为正，就接上当前元素；否则从当前元素重新开始。`best` 记录所有位置的最大值。

**易错点**：`best` 必须初始化为 `a[0]`，不能初始化为 0（全负数数组会错成 0）；答案是“连续子段”，不是子序列，不能跳着选。样例中最优子段为 [4, -1, 2, 1]，和为 6。""",
             "`cur = max(a[i], cur + a[i])`；全负数时 best 保留最大负数。"),
    ]),

    ("dsu", [
        prog("dsu", 2, r"""有 n 个人（编号 1～n），初始互不相识。执行 m 条操作：
- `1 x y`：x 与 y 成为朋友（合并所在集合）；
- `2 x y`：询问 x 与 y 是否在同一个集合。

输入：第一行 n、m（1 ≤ n, m ≤ 10^5）；接下来 m 行每行三个整数 op、x、y。
输出：对每个 op=2 的询问输出一行 `yes` 或 `no`。

样例输入：
```text
5 5
1 1 2
2 1 2
2 1 3
1 2 3
2 1 3
```

样例输出：
```text
yes
no
yes
```""", r"""#include <stdio.h>
static int fa[100005], sz[100005];

int find(int x)
{
    while (x != fa[x]) {
        fa[x] = fa[fa[x]];   /* 路径压缩 */
        x = fa[x];
    }
    return x;
}

int main(void)
{
    int n, m, i;
    scanf("%d%d", &n, &m);
    for (i = 1; i <= n; i++) { fa[i] = i; sz[i] = 1; }
    while (m--) {
        int op, x, y;
        scanf("%d%d%d", &op, &x, &y);
        int rx = find(x), ry = find(y);
        if (op == 1) {
            if (rx == ry) continue;
            if (sz[rx] < sz[ry]) { int t = rx; rx = ry; ry = t; }
            fa[ry] = rx;          /* 小集合并入大集合 */
            sz[rx] += sz[ry];
        } else {
            printf("%s\n", rx == ry ? "yes" : "no");
        }
    }
    return 0;
}""", """**思路**：并查集用 `fa[x]` 指向父结点，`find` 找到根；合并时把两个根连起来。路径压缩让查找路径上的点直接指向根，按大小合并避免树退化成链。

**复杂度**：均摊 O(α(n))，α 是反阿克曼函数，实际接近 O(1)。

**易错点**：合并前要重新 `find(x)`、`find(y)`，不要用原始 x、y；初始化 `fa[i]=i`；路径压缩递归版在树很深时可能栈溢出，可以用上面的迭代写法。""",
             "并查集合并的是根，不是 x 和 y；按大小合并 + 路径压缩。"),

        choice("dsu", 1, r"""并查集同时使用路径压缩与按秩（按大小）合并时，`find`/合并操作的均摊时间复杂度是（ ）。""",
               ["O(1)", "O(log n)", "O(α(n))，α 为反阿克曼函数，增长极慢", "O(n)"], 2,
               "路径压缩 + 按秩合并的均摊复杂度为 O(α(n))，其中 α(n) 是反阿克曼函数，在 n 处于任何实际规模时都极小（可近似看作常数），但严格写不是 O(1)。", "只有路径压缩没有按秩合并最坏可以是 O(m log n)，两者结合才是 O(α(n))。"),
    ]),

    ("graph", [
        prog("graph", 3, r"""给定 n 个点、m 条无向边的带权图，边权为非负整数。求从点 1 到点 n 的最短路长度；若不可达输出 -1。

输入：第一行 n、m（1 ≤ n ≤ 100，0 ≤ m ≤ n(n−1)/2）；接下来 m 行 u、v、w（1 ≤ u, v ≤ n，0 ≤ w ≤ 10^4）。可能有重边。
输出：1 到 n 的最短路，或 -1。

样例输入：
```text
5 6
1 2 2
1 3 5
2 3 1
3 5 5
2 4 6
4 5 1
```

样例输出：
```text
8
```""", r"""#include <stdio.h>
#define INF 4000000000000000000LL
static long long g[105][105], dist[105];
static int used[105];

int main(void)
{
    int n, m, i, j;
    scanf("%d%d", &n, &m);
    for (i = 1; i <= n; i++)
        for (j = 1; j <= n; j++)
            g[i][j] = (i == j) ? 0 : INF;
    for (i = 0; i < m; i++) {
        int u, v;
        long long w;
        scanf("%d%d%lld", &u, &v, &w);
        if (w < g[u][v]) { g[u][v] = w; g[v][u] = w; }
    }
    for (i = 1; i <= n; i++) { dist[i] = INF; used[i] = 0; }
    dist[1] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        long long best = INF;
        for (i = 1; i <= n; i++)
            if (!used[i] && dist[i] < best) { best = dist[i]; u = i; }
        if (u == -1) break;
        used[u] = 1;
        for (i = 1; i <= n; i++)
            if (g[u][i] < INF && dist[u] + g[u][i] < dist[i])
                dist[i] = dist[u] + g[u][i];
    }
    if (dist[n] >= INF / 2) printf("-1\n");
    else printf("%lld\n", dist[n]);
    return 0;
}""", """**思路**：朴素 Dijkstra（邻接矩阵，O(n²)）：每轮从未确定的点中选 `dist` 最小的点 u，确定它的最短路；再用 u 松弛所有邻点。边权非负时，已确定的点不会再被更短的路径更新。

**复杂度**：O(n² + m) 时间，O(n²) 空间；n≤100 时足够。稀疏大图改用邻接表 + 堆优化 O((n+m) log n)。

**易错点**：重边要取最小值；无向图要存双向；`dist` 初始化为 INF，起点的 dist=0；判断不可达用 `dist[n] >= INF/2`，不要直接 `== INF` 以防溢出/初始值问题；有负权边不能用 Dijkstra。""",
             "Dijkstra 每轮选未访问的最小 dist 点；边权必须非负。"),

        choice("graph", 1, r"""关于 Dijkstra 算法，下列说法正确的是（ ）。""",
               ["它可以正确处理带负权边的图，只要没有负环", "它适用于边权非负的单源最短路；邻接矩阵朴素实现为 O(n²)", "它只能求 1 到 2 的最短路，不能求到 n", "它必须搭配优先队列才能运行"], 1,
               "Dijkstra 的核心假设是边权非负：这样被选出 dist 最小的点之后不会被更短路径更新。朴素邻接矩阵实现 O(n²)，堆优化 O((n+m) log n)。有负权边应使用 Bellman-Ford/SPFA 等（并注意负环）。", "Dijkstra 不能处理负权边；“必须用堆”也不对，朴素 O(n²) 同样正确。"),
    ]),

    ("math", [
        prog("math", 2, r"""给定 L 和 R，求闭区间 [L, R] 内素数的个数。

输入：一行两个整数 L、R（1 ≤ L ≤ R ≤ 10^6）。
输出：一个整数，区间内素数个数。

样例输入：
```text
10 30
```

样例输出：
```text
6
```""", r"""#include <stdio.h>
#define MAXN 1000000
static int comp[MAXN + 1], pref[MAXN + 1];

int main(void)
{
    int L, R, i, j;
    scanf("%d%d", &L, &R);
    for (i = 2; i <= R; i++) {
        if (!comp[i]) {
            for (j = i + i; j <= R; j += i) comp[j] = 1;
        }
    }
    for (i = 1; i <= R; i++)
        pref[i] = pref[i - 1] + (i >= 2 && !comp[i]);
    printf("%d\n", pref[R] - pref[L - 1]);
    return 0;
}""", """**思路**：埃氏筛：从小到大枚举 i，若 i 没有被标记为合数，则 i 是素数，把它的 2 倍、3 倍……标记为合数。再用前缀和 `pref[i]` 统计 ≤i 的素数个数，查询 [L,R] 为 `pref[R]-pref[L-1]`。

**复杂度**：筛法 O(n log log n)，前缀和 O(n)，空间 O(n)。

**易错点**：内层从 `i*i` 开始也能工作（j 用 long long 防溢出），这里从 `i+i` 开始更直观；1 不是素数；`pref` 从 1 开始，L=1 时 `L-1=0`，pref[0] 默认为 0。""",
             "埃氏筛只筛到 R；前缀和数组 pref 与 L-1 的边界。"),

        prog("math", 2, r"""计算 a^b mod p。

输入：一行三个整数 a、b、p（0 ≤ a, b ≤ 10^9，1 ≤ p ≤ 10^9）。
输出：a^b mod p 的值。

样例输入：
```text
2 10 1000
```

样例输出：
```text
24
```""", r"""#include <stdio.h>
long long qpow(long long a, long long b, long long p)
{
    long long r = 1 % p;
    a %= p;
    while (b > 0) {
        if (b & 1LL) r = r * a % p;
        a = a * a % p;
        b >>= 1;
    }
    return r;
}
int main(void)
{
    long long a, b, p;
    scanf("%lld%lld%lld", &a, &b, &p);
    printf("%lld\n", qpow(a, b, p));
    return 0;
}""", """**思路**：二进制快速幂：把指数 b 拆成二进制，`a^(2^k)` 依次平方得到；当 b 的当前最低位为 1 时，把对应的幂乘进结果。每轮 b 右移一位。

**复杂度**：O(log b) 时间，O(1) 空间。

**易错点**：p=1 时结果应为 0，所以 `r` 要初始化为 `1 % p` 而不是 1；乘法 `r * a` 在 1e9 范围内可到 1e18，long long 能装下（约 9.22e18），但若 p 更大要改用 `__int128`；b=0 时循环不执行，返回 `1 % p`。""",
             "快速幂：底数先 %p；p=1 边界；乘法溢出检查。"),
    ]),
]


def build(groups):
    out = []
    labels = {m["id"]: m["name"] for m in ALG_MODULES}
    for module, qs in groups:
        assert len(qs) == 2, module
        for i, q in enumerate(qs, 1):
            q = dict(q)
            q["id"] = f"a-{module}-{i}"
            q["moduleLabel"] = labels[module]
            q.pop("answer", None) if q.get("type") == "choice" else None
            out.append(q)
    return out


QUESTIONS = build(GROUPS)
