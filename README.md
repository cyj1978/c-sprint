# C Sprint · C 语言期末 × 蓝桥杯 × 实验室

手机优先的 C 语言刷题站：围绕**期末第 1～8.2 章**、**蓝桥杯 C/C++ 赛道**、**真正精通 C / 进实验室**三条线组织。纯静态、无外部依赖，支持 PWA 离线与单文件离线版。

> 当前状态：**已上线 GitHub Pages：https://cyj1978.github.io/c-sprint/**（仓库 `cyj1978/c-sprint`，v1.6.0，2026-12-27）。iPhone 用 Safari 打开后点“分享 → 添加到主屏幕”。真编译首次需联网下载约 23MB 工具链；离线可切 JSCPP。Pages API `builds/latest=built`，线上标题已通过 microlink 验证；本机无 IPv6，Pages 直连仍受限。

## 1. 内容规模

| 项目 | 数量 / 数据 |
|---|---|
| 新题库 | 104 题：47 个考点组 × 2 种考法（94 题）+ 蓝桥进阶 5 组 × 2（10 题，选做） |
| 原卷 | 30 题（保留原题号、分值、特殊标记；Q9/Q23 重复、Q20 A/D 均按对、Q29 教材答案与 UB 标注） |
| 算法题库（首批） | **20 题**：10 个模块 × 2 题（模拟枚举、排序双指针、前缀和差分、二分、贪心、搜索、DP、并查集、图论最短路、数论快速幂）；原创仿真题，含题意/样例/思路/复杂度/C17 参考代码/易错点；题库页附蓝桥云课/Dotcpp/洛谷真题外链 |
| 精讲卡 | 50 张：47 个章节考点 + 3 张方法卡（读程序六步法、编程题模板、考场检查清单） |
| 复习资料 | 15 份：总纲、第 1～8 章讲义、蓝桥专项（含国赛算法地图）、C 标准库速查、嵌入式 C 实战、考前速查、扩展地图、来源与校订 |
| 正文字符 | **171,245**（去空白后的可见正文，含代码/标点；**已取消 20 万字硬上限，仅统计**） |
| 汉字数 | 50,924 |
| 主要题型 | 单选、填空、读程序、改错、程序填空、编程、算法编程/读程序、自评简答 |
| 代码演练场 | 双引擎：**真编译 Clang 21**（C89/C99/C11/C17/C23 可切换，首次下载约 23MB）+ 离线极速 **JSCPP 2.0.9**；**报错诊所**（中文解释 + 行号定位 + 改法）；7 个示例；4 秒运行超时 |
| 专业适配 | 阶段总表 S0～S6 + 集成电路/嵌入式方向能力分级 L1～L4；《嵌入式 C 实战》含寄存器位操作、`volatile`、结构体/端序、环形缓冲、状态机、嵌入式蓝桥考点 |
| 基础概念诊断 | **16 题**（8 章 × 2 题，全单选，约 6 分钟）；不显示答案、不污染刷题进度；报告含总分、8 章“掌握/模糊/薄弱”、弱项建议、16 题逐题解析、精讲/讲义直达；首页与“我的”回显上次结果 |

字符统计由 `tools/build_data.py` 输出（2026-12-27 用户确认取消 20 万字硬上限，`MAX_CHARS=None`，仅统计）；明细写入 `assets/build-stats.json`。当前口径：精讲 45,843 + 新题 14,258 + 原卷 7,158 + **算法题 11,923** + 讲义 89,063 + 首页/演练场/静态正文估算 3,000 = **171,245**。全站题量 **154 题**（新题 104 + 原卷 30 + 算法 20）。

## 2. 功能

- 底部 5 个 tab：**首页 / 题库 / 精讲 / 复习 / 我的**，hash 路由，支持浏览器前进后退与直达链接。
- 题库：
  - 三段切换：**新题库 104 题 / 原卷 30 题 / 算法 20 题**；新题库与原卷支持章节、题型、状态（全部/未做/错题/已做/收藏）筛选；算法题库支持**模块、题型、状态**筛选。
  - 单选点选后确认判分；填空兼容空格、全半角与常见标点，同义答案按 `accepted` 列表判定；主观题与算法题“先写 → 看参考答案/参考代码 → 自评”，自评错误进错题本。
  - 答错自动进错题本；收藏；重做本题；同考点另一考法跳转；原卷题可跳新题库同考点变式；关联精讲卡；算法题有“下一题”并在页脚标明“原创仿真题、非往年原题”。
  - 蓝桥进阶 10 题独立标为“蓝桥进阶（选做）”，不混入期末核心 94 题。
  - **算法题库**（首批 20 题）：10 个模块 × 2 题，全部为原创改写仿真题（题面不复制版权真题）；每题含输入输出、样例、思路、复杂度、C17 参考代码、易错点；`a-dp-2` 等读程序题给输出与推导；`a-greedy-2`、`a-dsu-2`、`a-graph-2` 为自动判分单选。题库页顶部有“真题入口（外部平台）”卡片：蓝桥云课、Dotcpp、洛谷（新窗口打开，不复制题面）。首页有算法题库入口，“我的”掌握度增加算法题库进度。
- 精讲：50 张卡，搜索（标题/一句话/讲解全文）、章节筛选、阅读标记、关联练习。
- 复习：15 份 Markdown 预渲染讲义（7 组），分组展示、阅读进度、上一篇/下一篇、表格与代码块移动端横向滚动。新增《C 标准库速查》（格式符/stdio/stdlib/string/ctype/math/stdint/assert/errno）与《嵌入式 C 实战》；蓝桥专项补国赛算法地图与第十八届时间提醒。
- **基础概念诊断**（首页入口 / `#/diagnose`，不占底部 tab）：16 道单选题，每章 2 题（第 1～8 章）。诊断过程不显示对错，不会可跳过；完成后生成：总分与百分比、8 章掌握度（2/2 掌握、1/2 模糊、0/2 薄弱）、整体建议、逐题“你的答案/正确答案/解析”、每章精讲与讲义直达、弱项重新诊断。结果单独保存到 `localStorage`，不计入刷题进度与错题本；首页与“我的”显示上次诊断并提供查看报告/重新诊断。
- 我的：已做/正确率/错题/收藏统计、最近基础诊断、掌握度进度、错题本、收藏、导出学习记录 JSON、重置进度（带二次确认）。
- **代码演练场**（首页入口 / `#/lab`，不占底部 tab）：双引擎。
  - **真编译 · Clang 21**（默认，http/https 在线）：`assets/vendor/clang/clang-worker.mjs` 在模块 Worker 中动态加载 YoWASP Clang 21（首次约 23MB，来自 jsDelivr，之后浏览器缓存），编译成 wasm32-wasi 后由本地 WASI 运行时执行。支持 C89/C99/C11/C17/C23 切换（默认 C17）、完整常用语法/标准库、结构体、`long long`、位运算、真实编译诊断；只编译单文件，`stdin` 需一次给全，无文件系统/网络/线程（`fopen` 失败）；程序运行 4 秒超时、加载/编译 120 秒超时。实测首次 6.3 秒（下载+编译），之后 C 编译约 0.04–0.2 秒。
  - **报错诊所**：解析 Clang 的 `main.c:行:列: error/warning`，按 20 类常见诊断映射为中文原因与改法（缺分号、括号不配对、表达式不完整、未声明标识符、未知类型、格式符/参数类型不匹配、指针类型、参数个数、缺 return、缺头文件、数组越界、未初始化、除零、链接错误等）；显示代码片段与 `^` 定位，可点击“定位第 N 行”回到编辑器；区分编译错误、警告（程序仍运行）、运行超时、退出码 134/139 崩溃。C17 下使用 `bool/nullptr/constexpr` 会额外提示切 C23。
  - **离线极速 · JSCPP 2.0.9**（断网/单文件默认）：教学子集，支持常用输入输出、循环、数组、函数、递归、指针传参；`int f(void)` 自动转 `int f()`，`scanf("%d",&a[i])` 需先读入临时变量；`struct`/`long long`/位运算等可能报错。
  - 示例 7 个：Hello、循环累加、素数判断、指针 swap、递归阶乘、冒泡排序、结构体（仅真编译）。输出终端显示退出码/耗时/编译失败；错误可读；代码只在浏览器本地执行，不上传服务器。
- 本地持久化：`localStorage` 键 `c-sprint-v1`（练题/收藏/已读/最近诊断）；演练场代码为会话内状态，不写入存储；重置进度会同时清空诊断记录。
- PWA：`manifest.webmanifest` + `sw.js`（页面导航 network-first，静态资源 stale-while-revalidate；缓存壳含 JSCPP 与 clang worker 小文件；23MB 工具链由浏览器缓存/CDN 负责）；离线单文件 `offline.html`（内联 CSS/JS/数据/JSCPP，跳过 SW 注册；真编译需在线版）。iOS 注意：局域网 `http://IP` 不能装 PWA/Service Worker，正式在 iPhone 上用需等 HTTPS 部署。
- iPhone 兼容（本轮预先优化，未真机实测）：输入框/选择框/代码编辑器在窄屏统一 16px 防 Safari 聚焦放大；顶栏 `env(safe-area-inset-top)` + 底栏安全区；`-webkit-tap-highlight-color: transparent` 与 `touch-action: manipulation`；`viewport-fit=cover`、`apple-mobile-web-app` meta 已有。上线前需在 iPhone Safari 实测触摸、滚动、真编译首次加载与“添加到主屏幕”。

## 3. 目录

```text
c-sprint/
├─ index.html                 # SPA 壳
├─ manifest.webmanifest
├─ sw.js                      # Service Worker（c-sprint-v1.6.0）
├─ offline.html               # 单文件离线版（构建产物）
├─ server.mjs                 # 本地静态服务器（默认 8789，监听局域网）
├─ assets/
│  ├─ app.css  app.js  data.js
│  ├─ vendor/JSCPP.es5.min.js  vendor/JSCPP.LICENSE.txt   # 离线解释器（MIT，按需懒加载）
│  ├─ vendor/clang/clang-worker.mjs  wasi-host.mjs  clang-in-browser.LICENSE.txt  # 真编译 Worker（MIT）
│  ├─ icon-192.png  icon-512.png  icon-maskable-512.png  apple-touch-icon.png
│  └─ build-stats.json
├─ source/
│  ├─ orig_bank.py            # 原卷 30 题
│  ├─ newbank_lib.py          # 新题构造器（C/J/F/S + build）
│  ├─ bank_new_a.py           # 第 1～4 章 18 组 36 题
│  ├─ bank_new_b.py           # 第 5～8 章 29 组 58 题
│  ├─ bank_extra.py           # 蓝桥进阶 5 组 10 题
│  ├─ alg_bank.py             # 算法题库：10 模块 × 2 = 20 题（原创仿真题）
│  ├─ topics_a.py  topics_b.py # 50 张精讲卡
│  └─ notes/                  # 15 份 Markdown 讲义
├─ tools/
│  ├─ build_data.py           # 校验 + Markdown 预渲染 + 字符统计 + data.js
│  ├─ build_icons.py          # PIL 生成图标
│  └─ build_offline.py        # 单文件离线版 + zip
├─ docs/                      # 预留（详细来源见 source/notes/来源与校订.md）
└─ README.md
```

根目录交付物（`D:\OneDrive\文档\默认项目\`）：

- `C语言速刷_手机离线版.html`（约 1,760 KB，离线单文件，已内联 JSCPP；真编译需在线版）
- `C语言速刷_手机离线版.zip`（约 426 KB）

## 4. 本地使用与构建

```powershell
cd D:\OneDrive\文档\默认项目\c-sprint

# 1) 重新生成 data.js（内容改动后必须执行）
$env:PYTHONIOENCODING='utf-8'
python -X utf8 tools/build_data.py

# 2) 仅在图标需要更新时执行
python -X utf8 tools/build_icons.py

# 3) 重新打包离线单文件与 zip
python -X utf8 tools/build_offline.py

# 4) 启动本地服务器（手机同一 Wi-Fi 可访问局域网地址）
node server.mjs            # http://localhost:8789/
```

依赖：Python 3.10+（`markdown`、`Pillow`），Node 18+（仅本地服务器与测试）。**不要手改 `assets/data.js`**，改 `source/` 后重跑构建。

## 5. 数据与校验

`tools/build_data.py` 在写 `data.js` 前会强制检查：

- 精讲 50 张、ID 唯一；47 个章节考点 + 3 张方法卡。
- 新题 104 题、ID 唯一；核心 94 题恰好 47 组 × 2 且同组考法不同；进阶 10 题 5 组 × 2 且同组考法不同；章节核心只允许 1～8，进阶为 9。
- 原卷 30 题连续编号；选择题 4 选项且答案下标合法；填空题有 `accepted` 与 `answer`；Q20 `answer_index=0` 且 `alt_indexes=[3]`；Q29 为选择题且下标 3。
- 算法题库 20 题、10 个模块各 2 题；ID 唯一；题型/难度合法；选择题 4 选项、自评题有 `answer` 与 `explain`。
- 讲义显式 h1 去除（页头已显示标题）；按 HTML 可见文本统计正文与汉字数；**20 万字硬上限已取消**（`MAX_CHARS=None`），只输出统计不拦截。
- 生成 `window.C_DATA = {...}`（`</` 转义为 `<\/`，防止内联脚本截断）。

题目字段：`id, bank('new'|'orig'|'alg'), chapter, group, topic, module, moduleLabel, style, type('choice'|'fill'|'self'), difficulty, stem, options, answer_index, alt_indexes, accepted, answer, explain, pitfall, point, stemHtml, optionsHtml, answerHtml, explainHtml, pitfallHtml, sibling, topicCard, relatedNew`。

## 6. 回归结果（2026-12-27）

测试脚本：`C:\Users\cgh38\AppData\Local\Temp\opencode\c-interact.mjs`（Chrome headless + CDP，390×844 移动视口 + 1280×900 桌面）。结果：**131 / 131 通过，pageErrors=0，consoleErrors=0**。另有算法题库专项 `c-alg-test.mjs` **29/29**、真编译专项 `c-clang-test.mjs` 11/11、编译诊断专项 `c-diag-test.mjs` 15/15、基础概念诊断专项 `c-dx-test.mjs` 28/28 通过（16 题作答/跳过/上一题、13/16 报告、章节弱项、16 条解析、localStorage、首页/我的回显、刷新保留、重置清空）。

覆盖：

- 首页/题库/精讲/复习/我的渲染，390 与 1280 无横向溢出；截图 19 张（`%TEMP%\opencode\c-shots`）。
- 基础诊断：16 题逐题作答（ch1 对 1 错 1、ch2 全错、其余全对）→ 总分 13/16；8 章行、第 1 章“模糊 1/2”、第 2 章“薄弱 0/2”、整体建议点名；16 条逐题解析与精讲/讲义链接；`diagnose` 写入且 `answered` 仍为空；首页/我的回显；刷新后保留；重新诊断跳过/上一题；重置后清空。
- 筛选：新题库/原卷按章节、题型、状态（未做/错题/已做/收藏）；列表数量 104 / 10 / 4 / 30 等。
- 算法题库：首页入口、三段切换、20 题列表、3 个外链、模块/题型/状态筛选（dp→2、dp+读程序→1、收藏→1、已做→2）；编程题自评错误→重做→正确；单选算法题自动判分；详情元信息/参考代码/解析/易错点；我的掌握度显示 2/20；`alg=20 / totalQuestions=154 / budget=null`。
- 单选：未选禁用提交 → 选错判错并写入 → 重做 → 选对；解析/答案面板；选项高亮。
- 填空：错答、全角标点、含空格头文件、同义答案“函数原型”、Q20 选 D 均按对、Q29 按教材 D 判对。
- 自评：查看答案前不显示；自评正确/错误写入。
- 收藏、错题本、我的统计、重置弹窗取消/确认、导出入口（下载逻辑不纳入自动断言）。
- 精讲：50 张、搜索“短路”、章节筛选、详情结构、已读持久化、关联练习。
- 讲义：15 份/7 组，抽检 plan/ch3/ch8/contest/stdlib/embedded/quick/ext/sources 渲染与无溢出。
- 代码演练场：首页入口；默认真编译 Clang 21 首次运行 Hello 成功；结构体示例输出 `Li: 92`；`long long`/位运算输出 `1099511627776 15`；编译错误显示 `error:` 与“编译失败”；真编译死循环 4 秒终止；切 JSCPP 后 6 个示例逐一核对（Hello / sum=15 / 97 is prime / a=7 b=3 / 6!=720 / 1 2 4 5 8）、死循环约 4 秒终止、错误可读、重置示例。
- 标准切换与报错诊所：默认 C17；C23 下 `bool/nullptr/constexpr` 样例输出 `1 1 3`；同一代码切 C17 报错并提示 C23；缺分号、未声明名字、格式符警告（程序仍运行）、数组越界警告均有中文解释；定位按钮选中对应行；JSCPP 模式隐藏标准选择器与诊断区。
- 复习资料新增：扩展地图第 11 节“全 C 知识阶段总表 S0～S6”、第 12 节“集成电路/嵌入式方向 L1～L4 能力分级与四学期路线”；《C 标准库速查》；《嵌入式 C 实战》；蓝桥专项第 15 节“国赛算法地图与训练法”。
- PWA：Service Worker 激活、manifest 可读、断网后通过 SW 打开精讲 50 张、断网后切 JSCPP 演练场仍可运行（vendor 已缓存）。
- 离线单文件：`file://` 打开首页、104 题列表、作答正常、默认 JSCPP 且真编译按钮禁用、演练场可运行，`window.__OFFLINE_SINGLE__ === true`。

## 7. 内容口径与来源

- 期末范围：第 1～8.2 章（指针作函数参数）。8.3 以后、第 9～12 章、C89～C23、名校 Lab、集成/嵌入式路线只在“扩展地图 / 蓝桥专项 / 代码演练场”出现。
- 双轨口径：考试题按老师/教材约定拿分，同时标注标准 C 的做法与 UB。典型：`void main` 非标准；`a += a -= a*a` 是 UB（Q29 保留教材 D，同时标注）；`char s[3]="abc"` 无 `'\0'`；`-5%2==-1`；`scanf` 的 `%f/%lf` 对应 `float*/double*`；`printf("%.2f", 2.675)` 常输出 `2.67`。
- 原卷答案非官方，按标准 C 推导；老师给标准答案时以老师为准。Q25 改为自评，Q28 接受“函数声明/函数原型”等变体。
- 新题库 94 题与蓝桥进阶 10 题均为原创变式；原卷来自用户提供的课程材料，版权归原作者/学校；外部资料只归纳改写并给链接，不整段复制。
- 参考来源：ISO C（C11/C17/C23 草案）、cppreference、蓝桥杯大赛官网/第十八届高校转发通知、2026 年第十七届省赛公开题解趋势、蓝桥杯电子赛嵌入式公开备赛资料、翁恺 MOOC/PTA/洛谷/蓝桥云课、OI Wiki/cp-algorithms、CMU 15-213 CS:APP Labs、Stanford CS107、UC Berkeley CS61C、南京大学 ICS/PA、MISRA C/BARR-C:2018/TI SPRP550/ARM CMSIS；代码演练场使用 clang-in-browser + YoWASP Clang 21（Apache-2.0 with LLVM exceptions）+ tiny-wasi-host 与 JSCPP 2.0.9（MIT）。详见 `source/notes/来源与校订.md`。
- **关于“另一份不在考试范围内的题”**：2026-12-27 已收到并通读 `c语言题库（最终修正版）.doc`（约 7.99 万字）：200 道单选（标注“仅针对 11 级定向专业”）+ 10 道程序改错 MODI.C + 15 道程序填空 FILL.C + 15 道编程 PROG.C。该文件属于旧式上机题库：`void main` 101 处、`gets(` 10 处，含 `a+=a-=a*a` 等 UB 题和旧标准结论，部分解析需校订；**不批量收录、不混入核心题库**，只借鉴“改错/程序填空/编程”的题型结构与常见考点（数组最值/平均、字符串、素数、矩阵、指针基础）。演练场示例思路经过重新验证与改写，不复制原题。
- **代码演练场边界**：真编译引擎 Clang 21 为真实编译器，但仍受浏览器运行时限制：单文件、无文件系统/网络/线程、`stdin` 需预先给全、无交互式输入；首次需联网下载约 23MB 工具链（jsDelivr），离线单文件不能用真编译。JSCPP 只是离线兜底的教学子集，不支持/不保证 `struct`、`long long`、位运算、复杂标准库、`scanf("%d",&a[i])` 等；`(void)` 形参仅做兼容转换；UB 结果不可信。正式作业/比赛仍建议本机 Dev-C++ / gcc / 蓝桥环境；见 `assets/vendor/JSCPP.LICENSE.txt`、`assets/vendor/clang/clang-in-browser.LICENSE.txt`。
- 可回退：改动前的旧 C 资料备份在 `D:\Tools\backup\C语言复习_20261227_before_v2`；旧资料未改动；本项目独立目录，可整体删除或回退。学习进度可在“我的”页一键重置，或先导出 JSON。

## 8. 发布记录（已完成，2026-12-27）

- **线上地址**：https://cyj1978.github.io/c-sprint/ ；仓库：https://github.com/cyj1978/c-sprint （公开）。
- **版本/缓存**：data.js 1.6.0，`sw.js` 缓存 `c-sprint-v1.6.0`；`.nojekyll` 已加入仓库（Pages 首次构建曾因缺它失败，补上后 `builds/latest=built`）。
- **部署方式**：因本机 github.com 连接不稳定，使用 OAuth device flow 取临时 token 后，经 `api.github.com` 的 Git Data API 上传全仓 47 个文件并创建 commit，再开启 Pages（branch `main` / `/`）；token 与轮询/部署脚本用完已删除，不落盘、不写 remote URL。
- **验证**：Pages API `builds/latest=built` 且 commit 与 `main` 一致；jsDelivr 按 commit 校验 `sw.js` 为 v1.6.0、`assets/build-stats.json` 为 1.6.0（alg=20、totalQuestions=154、bodyChars=171245）；`api.microlink.io` 远程抓取线上标题成功。本机 IPv4/IPv6 均无法直连 `cyj1978.github.io`，线上实际交互请在 iPhone/可访问网络回归。
- **后续更新**：可继续用同一 REST API 脚本（临时 token）或正常 `git push`；注意 `.nojekyll` 必须保留；更新后同步提升 `build_data.py` 的 VERSION 与 `sw.js` 缓存版本。真编译依赖 jsDelivr 的 `@yowasp/clang@21.1.4-3`（首次约 23MB），需在 iPhone 线上实测可达。
