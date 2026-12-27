# -*- coding: utf-8 -*-
"""原卷 30 题（用户上传的 30 题试卷；答案非官方，按 C 规则推导并标注原卷瑕疵）。"""

ORIG_NOTE = '本卷共 30 题、100 分：单选 12 + 填空 8 + 主观 10（6 道读程序 + 4 道编程）。原卷未提供官方答案，本站答案按标准 C 规则推导；若老师给出标准答案，以老师为准。原卷有三处需要注意：第 9 题与第 23 题代码完全相同；第 20 题 A、D 两个选项都印成了 852；第 29 题严格按标准 C 属于未定义行为，考试通常按教材推导选 D（-12）。'

QUESTIONS = [{'no': 1,
  'chapter': 4,
  'topic': '4-1',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': 'C 语言中关系表达式的值是 ______。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['0或1', '1或0', '0,1', '0/1', '真为1,假为0', '真为1，假为0'],
  'answer': '`0` 或 `1`（真为 1，假为 0）。',
  'explain': '关系运算的结果是整型值：成立时为 1，不成立时为 0。例如 `3<5` 的值为 1，`3>5` 的值为 0。',
  'point': '第4章，关系运算符和关系表达式。'},
 {'no': 2,
  'chapter': 1,
  'topic': '1-1',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '一个 C 语言程序可以包括多个函数，程序总是按照如下（ ）所描述的方式执行当前的程序。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['从本程序文件的第一个函数开始，到本程序文件的最后一个函数结束。',
              '从本程序文件的第一个函数开始，到本程序 `main()` 函数结束。',
              '从本程序 `main()` 函数开始，到本程序文件的最后一个函数结束。',
              '从 `main()` 函数开始，到 `main()` 函数结束。'],
  'answer_index': 3,
  'answer': '答案：D。',
  'explain': 'C 程序的执行入口是 `main()` 函数；从 `main` 的第一条语句开始，直到 `main` 函数返回（或程序结束）。其它函数只有在被调用时才执行。函数在文件中的定义顺序不影响入口。',
  'point': '第1章，C 程序的组成与执行过程。'},
 {'no': 3,
  'chapter': 7,
  'topic': '7-2',
  'style': '读程序',
  'type': 'self',
  'difficulty': 1,
  'stem': '阅读程序，写出下列程序的运行结果。\n'
          '\n'
          '```c\n'
          '#include<stdio.h>\n'
          'void Fun(int b);\n'
          'int main()\n'
          '{\n'
          '    int a=1;\n'
          '    printf("a=%d\\n",a);\n'
          '    Fun(a);\n'
          '    printf("a=%d\\n",a);\n'
          '    return 0;\n'
          '}\n'
          'void Fun(int b)\n'
          '{\n'
          '    printf("b=%d\\n",b);\n'
          '    int a=2;\n'
          '    b=2;\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '```text\na=1\nb=1\na=1\n```',
  'explain': 'C 语言函数参数是**值传递**。调用 `Fun(a)` 时把 `a` 的值 1 复制给形参 `b`；在 `Fun` 里修改 `b` 或定义局部 `a`，都不会改变 `main` 里的 `a`。所以最后 `main` 输出仍然是 1。',
  'point': '第7章，值传递、局部变量作用域。'},
 {'no': 4,
  'chapter': 4,
  'topic': '4-2',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '若执行以下程序时从键盘上输入 `3 4`，则输出结果是（ ）。\n'
          '\n'
          '```c\n'
          'void main()\n'
          '{ int a,b,s;\n'
          '  scanf("%d%d",&a,&b);\n'
          '  s=a;\n'
          '  if (a<b)\n'
          '      s=b;\n'
          '  s*=s;\n'
          '  printf("%d\\n",s);\n'
          '}\n'
          '```',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['16', '20', '14', '18'],
  'answer_index': 0,
  'answer': '答案：A。',
  'explain': '`a=3, b=4`；`s=a` 后 `s=3`；`a<b` 成立，`s=b=4`；`s*=s` 即 `s=s*s=16`；输出 16。',
  'point': '第4章，`if` 语句；第3章，复合赋值运算符。'},
 {'no': 5,
  'chapter': 2,
  'topic': '2-1',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '下列算法流程图的功能是求（ ）。\n\n流程：\n1. 输入 `n`\n2. `p = 1`\n3. `k` 从 1 变化到 `n`：`p = p * k`\n4. 输出 `p`',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['`n^k`', '`n!`', '`n^n`', '`k^n`'],
  'answer_index': 1,
  'answer': '答案：B。',
  'explain': '`p` 初值为 1，循环依次乘以 `1、2、…、n`，所以 `p = 1×2×…×n = n!`。若求 `n^k`，循环应乘 `n`，且循环 `k` 次；注意区分循环变量和乘数。',
  'point': '第2章，算法流程图；第5章，循环。'},
 {'no': 6,
  'chapter': 3,
  'topic': '3-7',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': '`float f1=3.14159f; printf("f1=%.3f\\n",f1);` 输出结果是 ______。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['f1=3.142'],
  'answer': '`f1=3.142`',
  'explain': '`%.3f` 表示按小数形式输出，保留 3 位小数；`3.14159` 四舍五入到 3 位是 `3.142`。`printf` 中 `f1=` 会原样输出。',
  'point': '第3章，printf 格式控制、浮点数精度。'},
 {'no': 7,
  'chapter': 7,
  'topic': '7-1',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '在 C 程序中，下面描述正确的是（ ）。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['函数的定义可以嵌套，但函数的调用不可以嵌套', '函数的定义不可以嵌套，但函数的调用可以嵌套', '函数的定义和函数调用都可以嵌套', '函数的定义和调用都不可以嵌套'],
  'answer_index': 1,
  'answer': '答案：B。',
  'explain': 'C 语言中**函数不能定义在另一个函数内部**（不能嵌套定义）；但函数可以在自己的执行过程中调用另一个函数（可以嵌套调用）。递归调用也是函数调用的一种。',
  'point': '第7章，函数的定义与调用。'},
 {'no': 8,
  'chapter': 7,
  'topic': '7-2',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '下列程序运行后的输出数据是（ ）。\n'
          '\n'
          '```c\n'
          'int sum(int n){\n'
          '    int s=0,i;\n'
          '    for(i=1;i<=n;i++) s+=i;\n'
          '    return s;\n'
          '}\n'
          'main(){\n'
          '    printf("sum(5)=%d\\n",sum(5));\n'
          '}\n'
          '```',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['sum(5)=15', 'sum(5)=3', 'sum(5)=6', 'sum(5)=10'],
  'answer_index': 0,
  'answer': '答案：A。',
  'explain': '`sum(5)` 计算 `1+2+3+4+5=15`，返回 15；`printf` 原样输出 `sum(5)=`，再接 15。',
  'point': '第7章，函数的参数与返回值；第5章，循环。'},
 {'no': 9,
  'chapter': 5,
  'topic': '5-2',
  'style': '读程序',
  'type': 'self',
  'difficulty': 2,
  'stem': '阅读程序，写出下列程序的运行结果。\n'
          '\n'
          '```c\n'
          '#include <stdio.h>\n'
          'void main()\n'
          '{ int i,sum = 0;\n'
          '  for (i = 1; i<=10; i++) ;\n'
          '  sum = sum + i;\n'
          '  printf("%d", sum);\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '`11`',
  'explain': '注意 `for (i = 1; i<=10; i++) ;` 后面有分号，循环体是**空语句**。循环只做 `i++`，直到 `i=11` 时条件不成立退出；然后 `sum = 0 + i = 11`，输出 11。这题考的就是“`for` 后面多写分号”的陷阱。\n'
             '\n'
             '**备注：** 本题与第 23 题代码完全相同。',
  'point': '第5章，`for` 循环、空语句、循环结束后的变量值。'},
 {'no': 10,
  'chapter': 5,
  'topic': '5-3',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '关于 `break` 和 `continue` 的使用，下列说法中正确的是（ ）。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['break 只能用在循环语句中，而 continue 用在 switch 语句中。',
              'break 只能用在 switch 语句中，而 continue 用在循环语句中。',
              'continue 能结束循环，而 break 只能结束本次循环。',
              'break 能结束循环，而 continue 只能结束本次循环。'],
  'answer_index': 3,
  'answer': '答案：D。',
  'explain': '- `break`：结束**所在的循环**（或 `switch` 语句），跳出整个循环/分支。\n'
             '- `continue`：结束**本次循环**，跳过循环体中后面的语句，直接进入下一次循环条件判断。\n'
             '- `continue` 不能用于 `switch`；`break` 可用于循环和 `switch`。',
  'point': '第5章，`break` 与 `continue`。'},
 {'no': 11,
  'chapter': 5,
  'topic': '5-6',
  'style': '编程',
  'type': 'self',
  'difficulty': 2,
  'stem': '编程实现：有一张厚度为 0.1 毫米的纸，重复将其对折，问对折多少次之后，其厚度可以抵达珠穆朗玛峰的高度（8848.86 米）？为了给珠穆朗玛峰量出中国高度，结合攀登者的案例和硬核无腿大爷夏伯渝：为实现梦想“无尽攀登”的案例，谈谈你的感受。',
  'score': '8分',
  'raw_section': '四、主观题 · 编程题（4 题）',
  'answer': '需要对折 **27 次**。参考程序：\n'
            '\n'
            '```c\n'
            '#include <stdio.h>\n'
            '\n'
            'int main(void)\n'
            '{\n'
            '    double h = 0.0001;   /* 0.1 mm = 0.0001 m */\n'
            '    int n = 0;\n'
            '\n'
            '    while (h < 8848.86) {\n'
            '        h *= 2;\n'
            '        n++;\n'
            '    }\n'
            '\n'
            '    printf("对折 %d 次后高度为 %.2f 米\\n", n, h);\n'
            '    return 0;\n'
            '}\n'
            '```\n'
            '\n'
            '运行结果：\n'
            '\n'
            '```text\n'
            '对折 27 次后高度为 13421.77 米\n'
            '```\n'
            '\n'
            '（`0.0001×2^26 = 6710.8864 m` 还不到峰高；`0.0001×2^27 ≈ 13421.77 m`，所以 27 次。）',
  'explain': '**感想（参考写法，考试可结合自己的语言改写）**\n'
             '\n'
             '> 让一张 0.1 毫米的纸达到珠峰高度，靠的不是一次用力，而是 27 '
             '次看似微小、却持续不断的积累。夏伯渝失去双腿仍坚持训练、一次次尝试，最终登顶，靠的也是这种把大目标拆成无数次坚持的“无尽攀登”精神。读程序时我体会到：循环每执行一次，厚度只翻一倍，但次数足够多时结果会非常惊人。学习 C '
             '语言也一样，今天多弄懂一个知识点、多调通一个程序，坚持下去，就能到达自己的“珠峰”。',
  'point': '第5章，while 循环；数据类型/精度；读题建立数学模型。'},
 {'no': 12,
  'chapter': 4,
  'topic': '4-2',
  'style': '单选',
  'type': 'choice',
  'difficulty': 2,
  'stem': '阅读程序，输出结果是（ ）。\n'
          '\n'
          '```c\n'
          '#include<stdio.h>\n'
          'void main()\n'
          '{ int a=0,b=0,c=0;\n'
          '  if(a=1)\n'
          '      b=1;\n'
          '  c=2;\n'
          '  printf("%d,%d,%d\\n", a, b, c);\n'
          '}\n'
          '```',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['1,0,0', '0,0,0', '0,0,2', '1,1,2'],
  'answer_index': 3,
  'answer': '答案：D。',
  'explain': '`if(a=1)` 是**赋值**，不是比较：先把 1 赋给 `a`，表达式的值为 1（真），所以执行 `b=1`。没有花括号，`if` 只控制 `b=1;` 这一句；`c=2;` 不受 `if` 控制，总会执行。最终 `a=1,b=1,c=2`。',
  'point': '第4章，`if` 结构与 `=`/`==` 的区别；第3章，赋值表达式。'},
 {'no': 13,
  'chapter': 6,
  'topic': '6-7',
  'style': '编程',
  'type': 'self',
  'difficulty': 2,
  'stem': '编写程序，从键盘上输入十个地区的面积存入数组，用冒泡法将十个地区面积按从小到大的顺序排列并输出。',
  'score': '8分',
  'raw_section': '四、主观题 · 编程题（4 题）',
  'answer': '```c\n'
            '#include <stdio.h>\n'
            '\n'
            'int main(void)\n'
            '{\n'
            '    float area[10], temp;\n'
            '    int i, j;\n'
            '\n'
            '    printf("请输入10个地区的面积：\\n");\n'
            '    for (i = 0; i < 10; i++)\n'
            '        scanf("%f", &area[i]);\n'
            '\n'
            '    /* 冒泡排序：从小到大 */\n'
            '    for (i = 0; i < 9; i++) {\n'
            '        for (j = 0; j < 9 - i; j++) {\n'
            '            if (area[j] > area[j + 1]) {\n'
            '                temp = area[j];\n'
            '                area[j] = area[j + 1];\n'
            '                area[j + 1] = temp;\n'
            '            }\n'
            '        }\n'
            '    }\n'
            '\n'
            '    for (i = 0; i < 10; i++)\n'
            '        printf("%.2f ", area[i]);\n'
            '    printf("\\n");\n'
            '    return 0;\n'
            '}\n'
            '```',
  'explain': '**说明：** 外层循环控制趟数（10 个数需要 9 趟），内层控制每趟比较到未排好的最后一个元素前。若把 `>` 改成 `<`，就是从大到小。数组要足够大，循环不要越界。',
  'point': '第6章，一维数组、冒泡排序；第5章，嵌套循环。'},
 {'no': 14,
  'chapter': 5,
  'topic': '5-3',
  'style': '单选',
  'type': 'choice',
  'difficulty': 2,
  'stem': '下面是一个程序段：\n\n```c\nint x,y;\nfor(y=1,x=2;y<=50;y++)\n{  if(x>=10)break;\n   x+=5;\n}\n```\n\n执行该程序段后，`x` 值为（ ）。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['12', '7', '3', '15'],
  'answer_index': 0,
  'answer': '答案：A。',
  'explain': '逐步追踪：\n- `y=1,x=2`，`x>=10` 不成立，`x+=5` → `x=7`\n- `y=2`，`x=7`，不成立，`x += 5` → `x=12`\n- `y=3`，`x=12` 成立，`break` 跳出循环\n所以 `x=12`。',
  'point': '第5章，`for`、`break`、循环变量追踪。'},
 {'no': 15,
  'chapter': 1,
  'topic': '1-1',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': '在 Visual C++ 中，要调用标准库函数时，必须在程序中用编译预处理命令把相应的头文件包含到程序中，例如，要调用 `printf()`、`scanf()` 等函数时，必须在程序开头加 ______。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['#include<stdio.h>', '#include <stdio.h>'],
  'answer': '`#include <stdio.h>`',
  'explain': '`printf`、`scanf` 等标准输入输出函数声明在 `<stdio.h>` 中。注意预处理命令末尾不加分号；`<stdio.h>` 用尖括号表示标准库头文件。',
  'point': '第1/3章，编译预处理命令、头文件。'},
 {'no': 16,
  'chapter': 2,
  'topic': '2-2',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': '程序的流程一般分为 ______、选择结构、循环结构。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['顺序结构'],
  'answer': '顺序结构',
  'explain': '结构化程序的三种基本控制结构：顺序、选择（分支）、循环。',
  'point': '第2章，结构化程序设计。'},
 {'no': 17,
  'chapter': 1,
  'topic': '1-3',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': 'C 语言中的每条基本语句以 ______ 作为结束符。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': [';', '；', '分号', '分号;'],
  'answer': '分号 `;`',
  'explain': 'C 语言的简单语句、声明、函数调用等都以分号结束。注意：`if`、`for`、`while` 之后的括号不加分号，但空语句、`return`、赋值等要加分号。',
  'point': '第1/3章，C 语言基本语法。'},
 {'no': 18,
  'chapter': 5,
  'topic': '5-1',
  'style': '单选',
  'type': 'choice',
  'difficulty': 2,
  'stem': '有程序段如下：\n\n```c\nint k=10;\ndo\n{  k=k-1;\n}while(k>=0);\n```\n\n则下面描述中正确的是（ ）。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['语句“k=k-1;”执行 1 次', '语句“k=k-1;”执行 11 次', '语句“k=k-1;”执行 12 次', '语句“k=k-1;”执行 10 次'],
  'answer_index': 1,
  'answer': '答案：B。',
  'explain': '`do-while` 先执行循环体，再判断。`k` 的变化为：\n`10→9→8→7→6→5→4→3→2→1→0→-1`\n执行 11 次后 `k=-1`，`-1>=0` 不成立，循环结束。注意：当 `k` 变为 0 时，条件 `0>=0` 仍成立，还会再执行一次。',
  'point': '第5章，`do-while` 至少执行一次。'},
 {'no': 19,
  'chapter': 7,
  'topic': '7-3',
  'style': '读程序',
  'type': 'self',
  'difficulty': 2,
  'stem': '分析下面程序，写出其运行结果。\n'
          '\n'
          '```c\n'
          '#include<stdio.h>\n'
          'void fun(int x)\n'
          '{ if(x/4>0)\n'
          '      fun(x/4);\n'
          '  printf("%d ",x);\n'
          '}\n'
          'int main()\n'
          '{\n'
          '  fun(5);\n'
          '  printf("\\n");\n'
          '  return 0;\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '`1 5 `（数字 1、5，后面各有一个空格，最后换行）',
  'explain': '递归过程：\n- `fun(5)`：`5/4=1>0`，先调用 `fun(1)`\n- `fun(1)`：`1/4=0`，不再递归，输出 `1 `\n- 回到 `fun(5)`，输出 `5 `\n所以先输出 1，再输出 5。注意输出是在递归调用之后的。',
  'point': '第7章，函数的递归调用、输出顺序。'},
 {'no': 20,
  'chapter': 6,
  'topic': '6-1',
  'style': '单选',
  'type': 'choice',
  'difficulty': 1,
  'stem': '下列程序的输出结果是（ ）。\n\n```c\nmain()\n{  int i,a[10];\n   for(i=9;i>=0;i--)\n       a[i]=10-i;\n   printf("%d%d%d\\n",a[2],a[5],a[8]);\n}\n```',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['852', '123', '987', '852'],
  'answer_index': 0,
  'alt_indexes': [3],
  'answer': '答案：A。',
  'explain': '数组下标从 0 开始。循环把 `a[i] = 10 - i`：\n'
             '- `a[2] = 8`\n'
             '- `a[5] = 5`\n'
             '- `a[8] = 2`\n'
             '按顺序输出 `852`。\n'
             '\n'
             '**原卷说明：** 原卷 A、D 两个选项都印成了 `852`，所以选 A 或 D 都对应同一个正确数值；如果是严格单选，建议向老师确认。',
  'point': '第6章，一维数组与下标。'},
 {'no': 21,
  'chapter': 5,
  'topic': '5-7',
  'style': '编程',
  'type': 'self',
  'difficulty': 2,
  'stem': '编写程序，求 100~200 的全部素数。（素数又称质数。一个大于 1 的自然数，除了 1 和它自身外，不能被其他自然数整除的数叫做素数。）',
  'score': '8分',
  'raw_section': '四、主观题 · 编程题（4 题）',
  'answer': '```c\n'
            '#include <stdio.h>\n'
            '\n'
            'int main(void)\n'
            '{\n'
            '    int n, i, isPrime;\n'
            '\n'
            '    for (n = 100; n <= 200; n++) {\n'
            '        isPrime = 1;               /* 先假设 n 是素数 */\n'
            '        for (i = 2; i * i <= n; i++) {\n'
            '            if (n % i == 0) {\n'
            '                isPrime = 0;       /* 找到因子，不是素数 */\n'
            '                break;\n'
            '            }\n'
            '        }\n'
            '        if (isPrime)\n'
            '            printf("%d ", n);\n'
            '    }\n'
            '    printf("\\n");\n'
            '    return 0;\n'
            '}\n'
            '```\n'
            '\n'
            '**输出**\n'
            '\n'
            '```text\n'
            '101 103 107 109 113 127 131 137 139 149 151 157 163 167 173 179 181 191 193 197 199\n'
            '```\n'
            '\n'
            '共 21 个。',
  'explain': '**说明：** 判断一个数 `n` 是否为素数，只需检查 2～√n 之间有没有因子（`i*i<=n` 即 `i<=√n`）。注意 1 不是素数；若题目从 100 开始，100 不是素数。',
  'point': '第5章，循环、break；第4章，if；素数判断算法。'},
 {'no': 22,
  'chapter': 3,
  'topic': '3-1',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': 'C 语言的数据类型非常丰富，数据处理能力很强，其基本数据类型分为整形、实型、______等。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['字符型', 'char', '字符型(char)', '字符型（char）'],
  'answer': '字符型（`char`）',
  'explain': 'C 的基本数据类型通常分为整型、实型（浮点型）、字符型；再加上构造类型、指针类型、空类型等，构成完整的数据类型体系。（题目里的“整形”应为“整型”。）',
  'point': '第3章，数据类型分类。'},
 {'no': 23,
  'chapter': 5,
  'topic': '5-2',
  'style': '读程序',
  'type': 'self',
  'difficulty': 2,
  'stem': '分析下面程序，写出其运行结果。\n'
          '\n'
          '```c\n'
          '#include <stdio.h>\n'
          'void main()\n'
          '{ int i,sum = 0;\n'
          '  for (i = 1; i<=10; i++) ;\n'
          '  sum = sum + i;\n'
          '  printf("%d", sum);\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '`11`（与第 9 题代码相同）',
  'explain': '同第 9 题：`for` 后是空语句，循环结束后 `i=11`，`sum = 0 + 11 = 11`。\n\n**备注：** 原卷的第 9 题与第 23 题重复，保留原题号。',
  'point': '第5章，for 循环、空语句。'},
 {'no': 24,
  'chapter': 5,
  'topic': '5-6',
  'style': '编程',
  'type': 'self',
  'difficulty': 2,
  'stem': '编写程序，输出所有的“水仙花数”。所谓“水仙花数”是指一个三位数，其各位数字的立方和等于该数本身。例如 153 是一个“水仙花数”，因为：1³+5³+3³=153。',
  'score': '8分',
  'raw_section': '四、主观题 · 编程题（4 题）',
  'answer': '```c\n'
            '#include <stdio.h>\n'
            '\n'
            'int main(void)\n'
            '{\n'
            '    int n, a, b, c;\n'
            '\n'
            '    for (n = 100; n <= 999; n++) {\n'
            '        a = n / 100;          /* 百位 */\n'
            '        b = n / 10 % 10;      /* 十位 */\n'
            '        c = n % 10;           /* 个位 */\n'
            '        if (a*a*a + b*b*b + c*c*c == n)\n'
            '            printf("%d ", n);\n'
            '    }\n'
            '    printf("\\n");\n'
            '    return 0;\n'
            '}\n'
            '```\n'
            '\n'
            '**输出**\n'
            '\n'
            '```text\n'
            '153 370 371 407\n'
            '```',
  'explain': '**思路**：枚举 100～999 的每个三位数，用 `n/100` 取百位、`n/10%10` 取十位、`n%10` 取个位，判断三个数字的立方和是否等于 n，满足就输出。**易错点**：范围要覆盖 100～999；十位是 `n/10%10` 而不是 `n/10`；9³=729 不会溢出 int；若题目要求每行一个数，把输出改成 `printf("%d\\n", n);`。',
  'point': '第5章，循环；第3章，整除 `/` 与取余 `%` 拆位；第4章，if。'},
 {'no': 25,
  'chapter': 3,
  'topic': '3-8',
  'style': '填空',
  'type': 'self',
  'difficulty': 2,
  'stem': '如果希望输入的数据用逗号分隔：34.5，78.5，正确的 `scanf` 语句是 ______。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'answer': '`scanf("%f,%f", &a, &b);`（假设 `a`、`b` 是 float 变量）',
  'explain': '输入中有逗号，格式串里也要写逗号：`"%f,%f"`，不能用空格代替。还要注意：\n'
             '- 变量前必须加取地址符 `&`；\n'
             '- 若变量是 `double`，应写 `"%lf,%lf"`；\n'
             '- 若实际输入是中文全角逗号“，”，则平台/输入法需切换为英文逗号，否则匹配失败；\n'
             '- 输入形式应与格式串一致：`34.5,78.5`。',
  'point': '第3章，scanf 的格式控制与地址参数。'},
 {'no': 26,
  'chapter': 7,
  'topic': '7-1',
  'style': '读程序',
  'type': 'self',
  'difficulty': 1,
  'stem': '阅读程序，写出运行结果。\n'
          '\n'
          '```c\n'
          '#include<stdio.h>\n'
          'int max(int x, int y);   // 对max函数的声明\n'
          'int main()\n'
          '{\n'
          '    int a,b,c;\n'
          '    a=10;b=20;\n'
          '    c=max(a,b);\n'
          '    printf("%d和%d的较大者是%d\\n",a,b,c);\n'
          '    return 0;\n'
          '}\n'
          'int max(int x,int y)\n'
          '{\n'
          '    int z;\n'
          '    if(x>y)\n'
          '        z=x;\n'
          '    else\n'
          '        z=y;\n'
          '    return z;\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '`10和20的较大者是20`',
  'explain': '`max(10,20)` 比较 `x>y`，返回较大的 20，赋给 `c`。`printf` 原样输出 `10和20的较大者是`，再输出 20。',
  'point': '第7章，函数调用、参数、返回值；第4章，if-else。'},
 {'no': 27,
  'chapter': 7,
  'topic': '7-2',
  'style': '读程序',
  'type': 'self',
  'difficulty': 2,
  'stem': '分析下面程序，写出其输出结果。\n'
          '\n'
          '```c\n'
          '#include<stdio.h>\n'
          'void main ()\n'
          '{ int a,b;\n'
          '  void p(int,int);\n'
          '  a=5; b=8;\n'
          '  p(a,b);\n'
          '  p(a+b,a);\n'
          '  p(a/b,b);\n'
          '}\n'
          'void p(int x,int y)\n'
          '{ y=x+y;\n'
          '  printf("%d,%d\\n",x,y);\n'
          '}\n'
          '```',
  'score': '8分',
  'raw_section': '三、主观题 · 读程序写结果（6 题）',
  'answer': '```text\n5,13\n13,18\n0,8\n```',
  'explain': '每次调用都是值传递，`p` 内的 `y` 改变不影响调用处的变量；`a、b` 在调用后仍为 5、8。\n'
             '- `p(a,b)`：`x=5,y=8` → `y=13` → 输出 `5,13`\n'
             '- `p(a+b,a)`：实参先算 `5+8=13`、`a=5` → `x=13,y=5` → `y=18` → 输出 `13,18`\n'
             '- `p(a/b,b)`：`5/8` 是整数除法，结果为 0 → `x=0,y=8` → `y=8` → 输出 `0,8`',
  'point': '第7章，函数值传递、实参求值顺序；第3章，整数除法。'},
 {'no': 28,
  'chapter': 7,
  'topic': '7-1',
  'style': '填空',
  'type': 'fill',
  'difficulty': 1,
  'stem': '当函数定义被放在函数调用的后面，就需要在函数调用之前，加上 ______，目的是告知编译程序本函数将要调用某个函数的函数名、函数类型、参数个数和参数类型。',
  'score': '1分',
  'raw_section': '二、填空题（8 题）',
  'accepted': ['函数声明', '函数原型', '函数声明(函数原型)', '函数声明（函数原型）', '函数声明/函数原型'],
  'answer': '函数声明（也叫函数原型）',
  'explain': '函数声明的一般形式：`返回类型 函数名(参数类型1, 参数类型2, ...);`，例如 `int max(int x, int y);`。末尾要有分号。函数声明不等于函数定义。',
  'point': '第7章，函数的声明/原型。'},
 {'no': 29,
  'chapter': 3,
  'topic': '3-5',
  'style': '单选',
  'type': 'choice',
  'difficulty': 3,
  'stem': '若 `a` 为 `int` 类型，且其值为 3，则执行完表达式 `a+=a-=a*a` 后，`a` 的值是（ ）。',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['9', '6', '-3', '-12'],
  'answer_index': 3,
  'answer': '答案：D。',
  'explain': '赋值运算符右结合，表达式按 `a += (a -= (a * a))` 理解：\n'
             '1. `a*a = 9`\n'
             '2. `a -= 9` → `a = 3 - 9 = -6`\n'
             '3. `a += -6` → `a = -6 + (-6) = -12`\n'
             '\n'
             '**重要提醒：** 在标准 C 中，这个表达式在两次赋值之间修改了同一个 `a`，属于**未定义行为**，实际运行结果可能随编译器/优化级别变化（例如也有得到 `-3` 的情况）。考试通常按上面的教材推导选 D，但要知道它并不是“标准保证”的结果。',
  'point': '第3章，复合赋值运算符；第4章，表达式求值（附加说明：UB）。'},
 {'no': 30,
  'chapter': 4,
  'topic': '4-3',
  'style': '单选',
  'type': 'choice',
  'difficulty': 2,
  'stem': '执行下面的程序段后，`a` 和 `b` 的值分别为（ ）。\n\n```c\nint a=3,b=5,c;\nc=(a>--b)?a++:b--;\n```',
  'score': '1分',
  'raw_section': '一、单选题（12 题）',
  'options': ['4,5', '3,3', '4,4', '3,2'],
  'answer_index': 1,
  'answer': '答案：B。',
  'explain': '条件运算符先求 `a > --b`：\n- `--b` 是**前置自减**：先 `b=4`\n- `3 > 4` 为假\n- 因此执行冒号后的 `b--`：`c=4`，然后 `b=3`\n- `a++` 不执行，`a` 保持 3\n\n所以 `a=3, b=3`。',
  'point': '第4章，条件运算符；自增/自减的前后置区别。'}]
