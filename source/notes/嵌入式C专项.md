# 嵌入式 C 实战：volatile、寄存器、环形缓冲与状态机

> 定位：给集成电路 / 嵌入式 / 电子类方向学生从“会做 C 题”过渡到“能给芯片写可靠代码”。这是扩展地图第 12 节的实战展开，对应能力 L2～L3。板级细节（芯片型号、外设、库、开发环境）以当届竞赛大纲、开发板原理图和原厂手册为准。

## 1. 三个思维转变

| 课堂 C | 嵌入式 C |
|---|---|
| 变量在内存里，只有 CPU 改它 | 寄存器/内存会被外设、DMA、中断在任意时刻改；`volatile` 告诉编译器每次都真的访问 |
| 程序顺序执行 | 主循环 + 中断异步并发；共享数据要考虑原子性与临界区 |
| 内存很大、栈很深 | Flash/RAM 以 KB 计；大数组/深递归/动态分配可能直接溢出 |
| 出错了加 `printf` | 可能没有屏幕/串口；要靠 LED、逻辑分析仪、示波器、GDB/JTAG、寄存器快照 |

一句话：**嵌入式 C 不是“语法更难的 C”，而是“每个字节、每个时序都要能解释”的 C。**

## 2. 固定宽度与寄存器位操作

用 `<stdint.h>` 的 `uint8_t/uint16_t/uint32_t/int32_t` 表达寄存器与协议字段。`int` 在不同平台可能 16/32 位，不要拿它赌硬件。

```c
#include <stdint.h>

/* 以 32 位寄存器为例；地址必须查参考手册，下面是示意 */
#define RCC_AHB1ENR   (*(volatile uint32_t *)0x40023830u)
#define BIT(n)        (1u << (n))

void clock_on(void) {
    RCC_AHB1ENR |= BIT(0);           /* 置位：读-改-写 */
    RCC_AHB1ENR &= ~BIT(1);          /* 清位 */
    RCC_AHB1ENR ^= BIT(2);           /* 翻转 */
    if (RCC_AHB1ENR & BIT(3)) { /* 测试某位 */ }
}
```

**必记规则**

- 置 1 用 `|=`，清 0 用 `&= ~`，翻转用 `^=`，读位用 `&`；不要写 `reg = reg | ...` 又忘了其他位。
- 移位量 `k` 必须满足 `0 <= k < 位宽`；移位数越界是 UB。用 `1u`/`UINT32_C(1)` 避免有符号左移溢出。
- 读-改-写（置位/清位）不是原子操作；若中断也会改同一寄存器，需要临界区或硬件原子位操作。
- 有符号数做位运算、左移、右移容易踩坑；优先无符号。`x & (x - 1)` 清最低位 1，`x & -x` 取最低位 1（无符号）。
- 位域（`struct { unsigned flag : 1; }`）布局依赖编译器和 ABI（位序、跨字节、对齐），**不要用来映射硬件寄存器或通信协议**；用显式移位和掩码。

## 3. `volatile`：它保证什么、不保证什么

`volatile` 告诉编译器：这个对象可能在程序控制之外被修改，**每次读写都必须生成真正的内存访问，不能缓存在寄存器里，也不能随意消除**。常见用途：

1. 内存映射的硬件寄存器；
2. 中断服务程序（ISR）与主循环共享的标志/数据；
3. DMA 收发的缓冲区；
4. 可能被信号处理函数修改的变量。

```c
volatile uint8_t rx_ready = 0;   /* 主循环与 ISR 共享 */

void USART1_IRQHandler(void) {
    /* 读数据寄存器、清中断标志等 */
    rx_ready = 1;                /* ISR 置位 */
}

int main(void) {
    while (rx_ready == 0) { /* 等待；没有 volatile 可能被优化成死循环 */ }
    /* 处理数据 */
}
```

**`volatile` 不保证原子性**：`uint32_t` 在 32 位机上一次读写通常原子，但 `x++` 是读-改-写三步；多字节共享结构仍可能被 ISR 打断读到“半更新”状态。需要：

- 单字节标志：`volatile uint8_t` + 注意读写顺序；
- 多字节共享：关中断/临界区（保存并恢复中断状态），或用硬件原子指令/原子库；
- 主循环读、ISR 写：常用“快照”或双缓冲；不要只靠 `volatile` 当锁。

```c
static inline uint32_t critical_enter(void) {   /* 伪代码：按平台实现 */
    uint32_t primask = __get_PRIMASK();          /* ARM CMSIS 示例 */
    __disable_irq();
    return primask;
}
static inline void critical_exit(uint32_t primask) { __set_PRIMASK(primask); }
```

不要在临界区里做耗时操作；不要用 `volatile` 修饰大型数组“求快”，它会让每次访问都真的访存，可能更慢。

## 4. 结构体布局、对齐与端序

```c
struct Packet {
    uint8_t  type;
    uint32_t value;   /* 前面可能有 3 字节填充 */
    uint8_t  crc;
};
```

- 成员按自身对齐要求排列，结构体总大小也按最大对齐补齐；成员顺序会影响 `sizeof`。用 `offsetof(struct Packet, value)` 看偏移，`_Static_assert(sizeof(...))` 固定协议结构大小。
- **不要把结构体整体 `memcpy` 到通信缓冲区或直接 `fwrite`**：端序、填充、编译器差异都不可移植。应逐字段写入字节缓冲区。
- 端序：小端（低字节在低地址，x86/多数 ARM 常见）vs 大端；网络字节序常为大端，协议一般规定字节顺序。用位移拼装/解析，不依赖主机端序：

```c
static void put_u32_be(uint8_t *p, uint32_t v) {
    p[0] = (uint8_t)(v >> 24); p[1] = (uint8_t)(v >> 16);
    p[2] = (uint8_t)(v >> 8);  p[3] = (uint8_t)v;
}
static uint32_t get_u32_be(const uint8_t *p) {
    return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16)
         | ((uint32_t)p[2] << 8)  | (uint32_t)p[3];
}
```

- `char` 是否有符号由实现定义；处理字节用 `uint8_t`/`unsigned char`。`union` 做类型双关在 C 中允许读共同子对象，但**端序/对齐仍依赖实现**，不能代替序列化。
- 结构体指针强转可能违反对齐/严格别名；必要时 `memcpy` 到对齐的局部变量。

## 5. 环形缓冲区（Ring Buffer）：串口收发的核心

场景：ISR 每收到一个字节就写入，主循环取走；容量固定，不动态分配。

```c
#include <stdint.h>
#include <stddef.h>

#define RB_SIZE 64u
typedef struct {
    uint8_t  buf[RB_SIZE];
    volatile uint16_t head;   /* 写入位置（ISR/生产者） */
    volatile uint16_t tail;   /* 读取位置（主循环/消费者） */
    volatile uint16_t count;  /* 当前元素个数 */
} RingBuf;

void rb_init(RingBuf *rb) { rb->head = rb->tail = rb->count = 0; }

/* 只在一个上下文（如 ISR）写 head；返回 1 成功，0 满 */
int rb_put(RingBuf *rb, uint8_t v) {
    if (rb->count >= RB_SIZE) return 0;
    rb->buf[rb->head] = v;
    rb->head = (uint16_t)((rb->head + 1u) % RB_SIZE);
    rb->count++;
    return 1;
}

/* 只在另一个上下文（如主循环）动 tail；返回 1 成功，0 空 */
int rb_get(RingBuf *rb, uint8_t *v) {
    if (rb->count == 0) return 0;
    *v = rb->buf[rb->tail];
    rb->tail = (uint16_t)((rb->tail + 1u) % RB_SIZE);
    rb->count--;
    return 1;
}
```

**要点**

- 单生产者/单消费者时，`head` 和 `tail` 各只被一方写，`count` 被双方改就可能竞争；更严谨的做法是用 `head/tail` 的单调序号（或临界区保护 `count`、或容量取 2 的幂用掩码），并加 `_Static_assert((RB_SIZE & (RB_SIZE - 1)) == 0, ...)`。
- **空/满判断**：保留一个空位（`next_head == tail` 为满）或维护 `count`；两种只能选一种逻辑，别混。
- `volatile` 防止优化掉访问，但不保证多字节索引的原子性；C 内存模型下跨线程/中断还需原子/屏障（此处在单核中断场景配合临界区或单写者设计）。
- 中断里只做“取字节 → 入队”，不要解析整帧；解析放主循环。

## 6. 非阻塞状态机与帧解析

嵌入式主循环不能 `while (!data_ready);` 死等。用一个状态机逐字节推进，来一字节走一步：

```c
typedef enum { ST_SYNC1, ST_SYNC2, ST_LEN, ST_DATA, ST_CRC } ParseState;

typedef struct {
    ParseState state;
    uint8_t len, idx, crc;
    uint8_t data[32];
} FrameParser;

/* 返回 1 表示收完一帧（解析成功且校验通过）；0 继续 */
int fp_feed(FrameParser *p, uint8_t b) {
    switch (p->state) {
    case ST_SYNC1: if (b == 0xAA) p->state = ST_SYNC2; break;
    case ST_SYNC2: p->state = (b == 0x55) ? ST_LEN : (b == 0xAA ? ST_SYNC2 : ST_SYNC1); break;
    case ST_LEN:
        if (b == 0 || b > sizeof p->data) { p->state = ST_SYNC1; break; }
        p->len = b; p->idx = 0; p->crc = 0; p->state = ST_DATA; break;
    case ST_DATA:
        p->data[p->idx++] = b; p->crc ^= b;      /* 示例校验：逐字节异或 */
        if (p->idx >= p->len) p->state = ST_CRC; break;
    case ST_CRC:
        p->state = ST_SYNC1;
        if (b == p->crc) { return 1; }
        break;
    }
    return 0;
}
```

- 状态机把“等待整帧”拆成 O(1) 的单步操作，不阻塞主循环；超时由定时器另行复位状态。
- 帧格式必须处理：同步字误判、长度越界、粘包/拆包、校验失败、超时重同步。
- 示例用异或校验仅为教学；实际可用 CRC8/CRC16/校验和，并写表格驱动或查表实现。

## 7. 启动、内存布局与工具链

| 区域 | 存放 | 关键点 |
|---|---|---|
| `.text` | 代码、常量 | 常在 Flash |
| `.data` | 已初始化全局/静态变量 | 启动代码从 Flash 复制初值到 RAM |
| `.bss` | 未初始化/初值为 0 的全局/静态变量 | 启动代码清零；不占 Flash 数据空间 |
| `.stack` | 局部变量、返回地址、中断压栈 | 大小有限；大数组、深递归、大局部结构体危险 |
| `.heap` | `malloc` 等 | 嵌入式常禁用/限制；碎片与失败处理麻烦 |

- 启动文件/向量表：复位后先执行启动代码（设置栈顶、时钟、复制 `.data`、清 `.bss`、调 `main`）；中断向量表把 IRQ 映射到处理函数。具体名字与写法看芯片/工具链。
- 交叉编译典型工具：`arm-none-eabi-gcc`、`arm-none-eabi-objdump -d`、`arm-none-eabi-size`、`arm-none-eabi-nm`；调试用 GDB + OpenOCD/J-Link，或 IDE 断点。
- 工程习惯：`-Wall -Wextra -Werror`、`-std=c11/c17`、`volatile`/`const` 写对、避免未定义行为；关键模块不用 `malloc`；对输入长度/索引做边界检查；看门狗与错误码设计。
- 调试硬件问题：先确认时钟/电源/引脚复用，再看寄存器值，再用逻辑分析仪/示波器看时序；不要只盯着 C 代码。

## 8. 蓝桥杯嵌入式赛道：与软件赛的区别

据公开备赛资料与近年赛题，蓝桥杯电子赛“嵌入式设计与开发”常见平台为 **CT117E-M4（STM32G431RBT6，ARM Cortex-M4）**，常见开发方式为 STM32CubeMX + HAL 库 + Keil MDK；板载按键、LED、LCD、串口、ADC、定时器、I2C EEPROM 等。**具体平台、外设、编译环境和赛制以当届官方竞赛大纲/准考证为准**；2026 年公开通知显示第十八届软件赛 C/C++ 省赛为 2027-04-10 9:00—13:00，电子赛时间/赛项以官网通知为准。

| 模块 | 你要会什么 | 常见坑 |
|---|---|---|
| GPIO/按键/LED | 输入输出模式、上下拉、扫描/消抖、状态机 | 按键阻塞死等；忘记消抖；LED 低电平点亮 |
| 定时器/PWM | 预分频、自动重装、周期计算、中断 | 频率算错；中断里做长任务；重装值/计数溢出 |
| USART | 波特率、收发、中断/DMA、环形缓冲 | 只用轮询卡界面；帧解析不处理粘包；`volatile` 漏写 |
| ADC/DAC | 分辨率、参考电压、采样时间、触发/转换完成 | 没换算电压；采样率与滤波；忘记启动转换 |
| I2C/SPI | 起始/停止、应答、时钟、寄存器读写时序 | 地址 7/8 位混淆；上拉/速率；读写时序不匹配 |
| DMA | 搬数据不占 CPU、传输完成中断 | 缓冲区被覆盖；缓存一致性（带 cache 的芯片）；标志清除 |
| LCD/显示 | 状态显示与刷新策略 | 在主循环里大量阻塞刷新；局部数组过大压栈 |

**备赛优先级**：先把 GPIO + 按键 + 定时器 + 串口 + ADC 练成模板，再做 I2C/EEPROM、PWM、DMA、LCD 综合题；最后做整套 4 小时省赛/国赛模拟。**寄存器理解 + HAL 会用**两者都要：HAL 帮你快，参考手册帮你定位 bug。

## 9. 常见面试/实验室追问

1. `volatile` 和 `const` 能同时用吗？——能，如只读状态寄存器 `const volatile uint32_t *`；`const` 表示程序不修改，`volatile` 表示可能被外部改。
2. `volatile` 能保证 `x++` 原子吗？——不能；需关中断/原子指令/单写者。
3. 全局变量和局部变量默认值？——全局/静态默认 0（在 `.bss`/`.data` 启动时处理）；局部未初始化是随机值。
4. 为什么大数组要加 `static` 或放全局？——避免占栈；但嵌入式全局 RAM 也有限，要算 `.bss` 总大小。
5. 中断服务程序为什么不能 `printf`/`malloc`？——可能重入、阻塞、耗时，且 `printf` 非异步信号安全；ISR 只做最短的硬件交互与置标志。
6. 端序不同怎么通信？——协议规定字节序，发送端/接收端用位移逐字节编解码，不直接发结构体内存。

## 10. 自测（先做再看答案）

1. 写宏/函数：把 32 位寄存器 `reg` 的第 5 位置 1、清 0、翻转、读取，并说明为什么用 `1u`。
2. `volatile uint32_t ticks;` 在 ISR 中 `ticks++`，主循环读 `ticks`；这一定安全吗？为什么？
3. 环形缓冲区容量 8，`head=6, tail=3, count=5` 时，再放入 3 个字节会怎样？满判断有哪两种常见写法？
4. 结构体 `{ uint8_t a; uint32_t b; uint8_t c; }` 在 4 字节对齐下 `sizeof` 通常是多少？能直接 `fwrite(&s, sizeof s, 1, fp)` 作为协议吗？
5. 状态机解析帧时收到错误长度字节 `0xFF`，应该怎么处理？为什么不能直接 `while` 等完整帧？

**答案**：1. `reg |= 1u<<5; reg &= ~(1u<<5); reg ^= 1u<<5; bit = (reg>>5)&1u;`；`1u` 是无符号，避免有符号左移溢出/符号扩展，且 32 位寄存器按 32 位宽度运算。2. 不一定；`ticks++` 是读-改-写，主循环可能读到中间值；32 位对齐且单核下若只关心最终值可用“单写者 + 原子读”，通用做法是临界区或原子类型。3. 只能再放 3 个（count 到 8 满），第 4 个失败；满判断：`count == SIZE`，或保留一个空位 `next(head) == tail`。4. 通常 12 字节（1+3 填充+4+1+3 尾部填充，按 4 对齐）；不能直接作为协议——填充和端序不可移植，应逐字段序列化。5. 判为非法长度，复位到找同步字状态 `ST_SYNC1`（或推进到下一个候选同步字）；主循环若阻塞等整帧会卡死其他任务，状态机逐字节非阻塞处理，配合超时复位。
