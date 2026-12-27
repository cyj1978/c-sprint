# -*- coding: utf-8 -*-
"""算法题库扩展包：10 个模块各 +1 题（第 2 批，共 10 题）。题目均为原创改写，参考代码已人工核对。"""
from alg_bank import prog, ALG_MODULES

_RAW = [
    ("sim", prog("sim", 2, r"""输入一个合法日期（年、月、日），输出它的下一天日期。年份范围 1900～2100，需正确处理闰年与跨月、跨年（如 2024-02-28 的下一天是 2024-02-29，2024-12-31 的下一天是 2025-01-01）。

输入：一行三个整数 y、m、d。
输出：一行三个整数，表示下一天的 年 月 日。

样例输入：
```text
2024 2 28
```

样例输出：
```text
2024 2 29
```""", r"""#include <stdio.h>

int is_leap(int y)
{
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int main(void)
{
    int y, m, d;
    int md[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    scanf("%d%d%d", &y, &m, &d);
    md[2] += is_leap(y);
    d++;
    if (d > md[m]) {
        d = 1;
        m++;
        if (m > 12) { m = 1; y++; }
    }
    printf("%d %d %d\n", y, m, d);
    return 0;
}""", """**思路**：用月份天数表，2 月根据闰年临时加 1 天；日期加 1 后若超过当月天数就进位到 1 号、月份加 1；月份超过 12 就进位到 1 月、年份加 1。只改“下一天”，不需要循环。

**复杂度**：O(1)。

**易错点**：闰年规则是“能被 4 整除且不能被 100 整除，或能被 400 整除”；月份天数表下标 1～12，数组要 13 个元素；跨年时先月份归 1 再年份加 1。""",
                  "月份天数表、闰年、跨月与跨年三层 if 都要写全。")),

    ("sort", prog("sort", 2, r"""给定两个按升序排列的整数数组 A、B，请把它们合并成一个仍按升序排列的数组（保留重复元素），输出合并结果。

输入：第一行 n、m（1 ≤ n, m ≤ 10^5）；第二行 n 个 A 元素；第三行 m 个 B 元素。
输出：一行 n+m 个升序整数。

样例输入：
```text
4 3
1 3 5 7
2 3 8
```

样例输出：
```text
1 2 3 3 5 7 8
```""", r"""#include <stdio.h>
static int a[100005], b[100005], c[200005];

int main(void)
{
    int n, m, i = 0, j = 0, k = 0;
    scanf("%d%d", &n, &m);
    for (int t = 0; t < n; t++) scanf("%d", &a[t]);
    for (int t = 0; t < m; t++) scanf("%d", &b[t]);
    while (i < n && j < m) {
        if (a[i] <= b[j]) c[k++] = a[i++];
        else c[k++] = b[j++];
    }
    while (i < n) c[k++] = a[i++];
    while (j < m) c[k++] = b[j++];
    for (int t = 0; t < k; t++)
        printf("%d%c", c[t], t + 1 < k ? ' ' : '\n');
    return 0;
}""", """**思路**：双指针归并：i 指向 A、j 指向 B，每次把较小者放进结果数组；相等时先放 A（保持稳定）。某个数组先用完后，把另一个数组剩余部分直接接上。

**复杂度**：时间 O(n+m)，空间 O(n+m)。

**易错点**：`a[i] <= b[j]` 保证相等时取 A，结果稳定；两个“收尾 while”不能漏；`c` 数组容量要 n+m；n+m 较大时放全局/静态，避免栈溢出。读完整个数组再归并，不要边读边多重循环。""",
                     "归并双指针 + 两个收尾循环；相等时先取左边。")),

    ("prefix", prog("prefix", 3, r"""给定 n 行 m 列的整数矩阵，回答 q 次子矩阵求和：每次给出左上角 (x1, y1) 与右下角 (x2, y2)（行列从 1 开始），输出这个子矩阵内所有元素之和。

输入：第一行 n、m、q（1 ≤ n, m ≤ 1000，1 ≤ q ≤ 10^5）；接下来 n 行每行 m 个整数（|a[i][j]| ≤ 10^9）；接下来 q 行每行 x1、y1、x2、y2。
输出：每个询问一行，子矩阵元素和。

样例输入：
```text
3 4 2
1 2 3 4
5 6 7 8
9 10 11 12
1 2 2 3
2 2 3 4
```

样例输出：
```text
18
54
```""", r"""#include <stdio.h>
static long long s[1005][1005];

int main(void)
{
    int n, m, q, i, j;
    scanf("%d%d%d", &n, &m, &q);
    for (i = 1; i <= n; i++) {
        for (j = 1; j <= m; j++) {
            long long x;
            scanf("%lld", &x);
            s[i][j] = x + s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1];
        }
    }
    while (q--) {
        int x1, y1, x2, y2;
        scanf("%d%d%d%d", &x1, &y1, &x2, &y2);
        printf("%lld\n", s[x2][y2] - s[x1 - 1][y2] - s[x2][y1 - 1] + s[x1 - 1][y1 - 1]);
    }
    return 0;
}""", """**思路**：二维前缀和 `s[i][j]` 表示左上角 (1,1) 到 (i,j) 的矩形和。递推时当前格加“上方矩形 + 左方矩形 − 左上重叠部分”。询问子矩阵时用四个前缀和做容斥。

**复杂度**：预处理 O(nm)，每次询问 O(1)；空间 O(nm)。

**易错点**：`s` 用 long long，1e6 个 1e9 相加可到 1e15；公式里 `s[x1-1][y1-1]` 是加回来，不要漏；数组多开 5 行 5 列防 `n+1/m+1` 或下标 0；询问坐标从 1 开始，如果是 0 基要整体 +1。""",
                      "二维前缀和递推 + 查询容斥四个项；long long 防溢出。")),

    ("binary", prog("binary", 2, r"""给定一个升序数组（可能有重复值）和 q 个查询 x，对每个 x 输出数组中小于等于 x 的元素个数。

输入：第一行 n、q（1 ≤ n, q ≤ 10^5）；第二行 n 个升序整数；接下来 q 行每行一个整数 x。
输出：每个查询一行，输出个数。

样例输入：
```text
5 3
1 3 3 7 9
3
8
0
```

样例输出：
```text
3
4
0
```""", r"""#include <stdio.h>
static int a[100005];

int upper_bound(int a[], int n, int x)
{
    int l = 0, r = n;              /* 答案区间 [l, r] */
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] <= x) l = mid + 1;  /* mid 也算，向右侧找 */
        else r = mid;
    }
    return l;                      /* 第一个 > x 的位置 = <=x 的个数 */
}

int main(void)
{
    int n, q, i, x;
    scanf("%d%d", &n, &q);
    for (i = 0; i < n; i++) scanf("%d", &a[i]);
    while (q--) {
        scanf("%d", &x);
        printf("%d\n", upper_bound(a, n, x));
    }
    return 0;
}""", """**思路**：`upper_bound` 返回“第一个 > x 的位置”，因为数组升序，这个位置的下标正好等于“≤x 的元素个数”。区间 `[l, r)`，循环 `l < r`：若 `a[mid] <= x`，说明 mid 及左侧都满足，答案在右边，令 `l = mid + 1`；否则 `r = mid`。

**复杂度**：每次查询 O(log n)，总计 O((n+q) log n)。

**易错点**：`<=` 对应 upper_bound（第一个 >x），`<` 对应 lower_bound（第一个 >=x），两者只差一个符号；`l = mid + 1` 不要写成 `l = mid`（会死循环）；x 比所有数大时返回 n，比所有数小时返回 0。""",
                         "upper_bound 找第一个 >x，返回下标就是 <=x 的个数；循环区间 [l,r)。")),

    ("greedy", prog("greedy", 2, r"""有 n 个人在同一个水龙头前排队接水，第 i 个人接水需要 t[i] 时间。所有人从 0 时刻开始按某个顺序依次接水，一个人接水时其他人等待。定义每个人的“完成时间”= 他前面所有人接水时间 + 自己接水时间。请安排顺序，使所有人的完成时间之和最小，输出这个最小值。

输入：第一行 n（1 ≤ n ≤ 1e5）；第二行 n 个正整数 t[i]（t[i] ≤ 1e4）。
输出：最小完成时间总和。

样例输入：
```text
3
3 1 2
```

样例输出：
```text
10
```""", r"""#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b)
{
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void)
{
    int n, i;
    static long long t[100005];
    scanf("%d", &n);
    for (i = 0; i < n; i++) scanf("%lld", &t[i]);
    qsort(t, n, sizeof(t[0]), cmp);
    long long ans = 0;
    for (i = 0; i < n; i++)
        ans += t[i] * (n - i);   /* 第 i 个（0 基）接水时间被自己及后面 n-1-i 人各等一次 */
    printf("%lld\n", ans);
    return 0;
}""", """**思路**：让接水时间短的人先接。排序后，第 i 个（从 0 开始）的接水时间会出现在自己以及后面 n-1-i 个人的完成时间里，共被计算 n-i 次，所以总和为 Σ t[i]·(n-i)。

**复杂度**：排序 O(n log n)，求和 O(n)。

**易错点**：总时间可能很大（1e5 × 1e9 量级），用 long long；公式里是 `n - i` 不是 `n - i - 1`；qsort 比较器用无溢出写法；这题的最优性可用“交换相邻两人，短作业在前总完成时间不增”证明。""",
                         "短作业优先；Σ t[i]*(n-i)，用 long long。")),

    ("search", prog("search", 3, r"""给定 n 行 m 列的迷宫，'.' 表示可走，'#' 表示墙，'S' 是起点，'T' 是终点。每次只能向上、下、左、右走一格，求从 S 到 T 的最少步数；不可达输出 -1。

输入：第一行 n、m（1 ≤ n, m ≤ 1000）；接下来 n 行，每行一个长度为 m 的字符串。
输出：最少步数或 -1。

样例输入：
```text
5 5
S...#
.#.#.
.#...
...#.
...T.
```

样例输出：
```text
7
```""", r"""#include <stdio.h>

#define MAXN 1005
static char g[MAXN][MAXN];
static int dist[MAXN][MAXN];
static int qx[MAXN * MAXN], qy[MAXN * MAXN];
static int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1};

int main(void)
{
    int n, m, i, j, sx = -1, sy = -1;
    scanf("%d%d", &n, &m);
    for (i = 0; i < n; i++) scanf("%s", g[i]);
    for (i = 0; i < n; i++)
        for (j = 0; j < m; j++) {
            dist[i][j] = -1;
            if (g[i][j] == 'S') { sx = i; sy = j; }
        }
    int head = 0, tail = 0;
    dist[sx][sy] = 0;
    qx[tail] = sx; qy[tail] = sy; tail++;
    while (head < tail) {
        int x = qx[head], y = qy[head];
        head++;
        if (g[x][y] == 'T') break;
        for (int k = 0; k < 4; k++) {
            int nx = x + dx[k], ny = y + dy[k];
            if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
            if (g[nx][ny] == '#' || dist[nx][ny] != -1) continue;
            dist[nx][ny] = dist[x][y] + 1;
            qx[tail] = nx; qy[tail] = ny; tail++;
        }
    }
    for (i = 0; i < n; i++)
        for (j = 0; j < m; j++)
            if (g[i][j] == 'T') printf("%d\n", dist[i][j]);
    return 0;
}""", """**思路**：边权全为 1 的网格最短路用 BFS。起点入队、距离 0；每次弹出一个点，向四个方向扩展到未访问的可走格，距离 +1 并入队。第一次到达 T 时的距离就是最短步数。

**复杂度**：每个格最多入队一次，O(nm) 时间与空间。

**易错点**：`dist` 初始化为 -1 表示未访问；入队时就标记 dist，不能等出队，否则会重复入队；队列数组大小需要 n×m；起点/终点用 `S/T` 记录，不要假设位置；如果 T 不可达，dist 保持 -1，输出 -1。""",
                        "BFS 入队即标记；方格最短路 O(nm)。")),

    ("dp", prog("dp", 3, r"""给定两个字符串 A、B（只含小写字母，长度均不超过 1000），求它们的最长公共子序列长度。子序列不要求连续，但字符相对顺序不变。

输入：第一行字符串 A；第二行字符串 B。
输出：最长公共子序列长度。

样例输入：
```text
abcde
ace
```

样例输出：
```text
3
```""", r"""#include <stdio.h>
#include <string.h>
#define MAXN 1005
static int dp[2][MAXN];

int main(void)
{
    char a[MAXN], b[MAXN];
    scanf("%s %s", a, b);
    int n = (int)strlen(a), m = (int)strlen(b);
    for (int i = 1; i <= n; i++) {
        int cur = i & 1, pre = cur ^ 1;
        dp[cur][0] = 0;
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1])
                dp[cur][j] = dp[pre][j - 1] + 1;
            else
                dp[cur][j] = dp[pre][j] > dp[cur][j - 1] ? dp[pre][j] : dp[cur][j - 1];
        }
    }
    printf("%d\n", dp[n & 1][m]);
    return 0;
}""", """**思路**：`dp[i][j]` 表示 A 前 i 个字符与 B 前 j 个字符的 LCS 长度。若 `a[i-1]==b[j-1]`，`dp[i][j]=dp[i-1][j-1]+1`；否则取 `max(dp[i-1][j], dp[i][j-1])`。用滚动数组两行节省空间。

**复杂度**：O(nm) 时间；滚动数组 O(m) 空间。

**易错点**：字符下标是 i-1/j-1（dp 下标从 1 开始）；不相等时不要写成 `dp[i-1][j-1]`（会漏掉只匹配一边的情况）；滚动数组每行开头 `dp[cur][0]=0`；输入字符串长度要留出结束符空间。""",
                    "相等取左上+1；不等取上/左最大值；滚动数组注意行首。")),

    ("dsu", prog("dsu", 2, r"""给定 n 个点、m 条边的无向图（可能有重边，无自环），判断图中是否存在环。

输入：第一行 n、m（1 ≤ n ≤ 1e5，0 ≤ m ≤ 2e5）；接下来 m 行每行 u、v 表示一条无向边。
输出：有环输出 `yes`，无环输出 `no`。

样例输入：
```text
3 3
1 2
2 3
3 1
```

样例输出：
```text
yes
```""", r"""#include <stdio.h>
static int fa[100005], sz[100005];

int find(int x)
{
    while (x != fa[x]) { fa[x] = fa[fa[x]]; x = fa[x]; }
    return x;
}

int main(void)
{
    int n, m, i, cycle = 0;
    scanf("%d%d", &n, &m);
    for (i = 1; i <= n; i++) { fa[i] = i; sz[i] = 1; }
    for (i = 0; i < m; i++) {
        int u, v;
        scanf("%d%d", &u, &v);
        int ru = find(u), rv = find(v);
        if (ru == rv) { cycle = 1; continue; }
        if (sz[ru] < sz[rv]) { int t = ru; ru = rv; rv = t; }
        fa[rv] = ru;
        sz[ru] += sz[rv];
    }
    printf("%s\n", cycle ? "yes" : "no");
    return 0;
}""", """**思路**：无向图存在环，当且仅当按任意顺序加边时，某条边的两个端点已经连通。用并查集维护连通性：加边 (u,v) 前若 find(u)==find(v)，说明这条边与已有路径形成环；否则合并。

**复杂度**：O(m α(n))。

**易错点**：重边在无向图里会形成长为 2 的环，本算法也会判为环（如果题目不把重边当环，需要先去重，读清题意）；别把有向图判环照搬这个结论（有向图用拓扑排序/DFS 三色）；`fa` 初始化不要漏；无向边只加一次，不需要双向合并。""",
                         "加边前若两端已连通则有环；重边是否算环看题意。")),

    ("graph", prog("graph", 3, r"""有 n 门课程（编号 1～n）和 m 条先修关系 u→v，表示学 v 之前必须先学 u。请输出一个合法的学习顺序；如果存在循环依赖（无法学完），输出 `Impossible`。若同一时刻有多门课可选，优先输出编号最小的，保证答案唯一。

输入：第一行 n、m（1 ≤ n ≤ 1000，0 ≤ m ≤ 10000）；接下来 m 行每行 u、v。
输出：一行 n 个课程编号（空格分隔），或 `Impossible`。

样例输入：
```text
4 3
1 2
1 3
2 4
```

样例输出：
```text
1 2 3 4
```""", r"""#include <stdio.h>
#define MAXN 1005
#define MAXM 10005
static int head[MAXN], to[MAXM], nxt[MAXM], ecnt = 0;
static int indeg[MAXN], used[MAXN];

void add_edge(int u, int v)
{
    to[ecnt] = v; nxt[ecnt] = head[u]; head[u] = ecnt++;
    indeg[v]++;
}

int main(void)
{
    int n, m, i, u, v;
    scanf("%d%d", &n, &m);
    for (i = 1; i <= n; i++) head[i] = -1;
    for (i = 0; i < m; i++) { scanf("%d%d", &u, &v); add_edge(u, v); }
    for (int step = 0; step < n; step++) {
        int pick = -1;
        for (i = 1; i <= n; i++)
            if (!used[i] && indeg[i] == 0) { pick = i; break; }
        if (pick == -1) { printf("Impossible\n"); return 0; }
        used[pick] = 1;
        printf("%d%c", pick, step + 1 < n ? ' ' : '\n');
        for (int e = head[pick]; e != -1; e = nxt[e]) indeg[to[e]]--;
    }
    return 0;
}""", """**思路**：Kahn 算法（拓扑排序）：每次选一个入度为 0 的未用点输出，并删除它发出的所有边（后继入度减 1）。为了得到字典序最小解，每轮扫描编号最小且入度为 0 的点；n≤1000 时 O(n²+m) 足够（大规模可用小根堆 O((n+m)log n)）。

**复杂度**：O(n² + m)（扫描版），空间 O(n+m)。

**易错点**：若某一轮找不到入度 0 的点，说明有环，输出 `Impossible`；删边时遍历邻接表，边只删一次；`head` 初始化为 -1；有重边时入度会重复增加，也要相应重复减少；输出空格用 step 判断。""",
                        "每次取最小入度 0 点；取不到即有环；邻接表删边。")),

    ("math", prog("math", 3, r"""给定 n、k（0 ≤ k ≤ n ≤ 10^6），求组合数 C(n, k) 对质数 998244353 取模的结果。

输入：一行两个整数 n、k。
输出：C(n, k) mod 998244353。

样例输入：
```text
5 2
```

样例输出：
```text
10
```""", r"""#include <stdio.h>
#define MAXN 1000000
#define MOD 998244353LL
static long long fac[MAXN + 1], ifac[MAXN + 1];

long long qpow(long long a, long long b)
{
    long long r = 1;
    while (b > 0) {
        if (b & 1LL) r = r * a % MOD;
        a = a * a % MOD;
        b >>= 1;
    }
    return r;
}

int main(void)
{
    int n, k, i;
    scanf("%d%d", &n, &k);
    if (k < 0 || k > n) { printf("0\n"); return 0; }
    fac[0] = 1;
    for (i = 1; i <= n; i++) fac[i] = fac[i - 1] * i % MOD;
    ifac[n] = qpow(fac[n], MOD - 2);
    for (i = n; i > 0; i--) ifac[i - 1] = ifac[i] * i % MOD;
    printf("%lld\n", fac[n] * ifac[k] % MOD * ifac[n - k] % MOD);
    return 0;
}""", """**思路**：C(n,k)=n!/(k!(n−k)!) mod p。模质数 p 时用费马小定理：a^(p−2) 是 a 的模逆元，所以先预处理阶乘 fac[] 与逆阶乘 ifac[]，每次 O(1) 查询。

**复杂度**：预处理 O(n + log p)，查询 O(1)；空间 O(n)。

**易错点**：模数 998244353 是质数且 n < p，才能直接用费马小定理；`n=1e6` 两个 long long 静态数组约 16MB，可接受；乘法先 `% MOD`，long long 可装下 1e18 以下乘积；k<0 或 k>n 时组合数为 0；循环计算 ifac 从 n 倒推 `ifac[i-1]=ifac[i]*i%MOD`。""",
                    "阶乘+逆阶乘+费马小定理；n<p 才能直接用。")),
]

QUESTIONS_B = []
for _module, _q in _RAW:
    _q = dict(_q)
    _n = sum(1 for x in QUESTIONS_B if x["module"] == _module) + 3  # 接在首批 1、2 后
    _q["id"] = f"a-{_module}-{_n}"
    _q["moduleLabel"] = {m["id"]: m["name"] for m in ALG_MODULES}[_module]
    QUESTIONS_B.append(_q)
