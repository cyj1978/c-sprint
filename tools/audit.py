# -*- coding: utf-8 -*-
"""C Sprint 数据质量审计（自优化循环第 1 步）。
用法：python tools/audit.py
读取 assets/data.js + assets/app.js，检查题库完整性、重复题、模块分布、样本/代码覆盖、诊断与准入清单；
只读，不改文件。发现硬错误退出码 1。
"""
import json, os, re, sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
data_js = open(os.path.join(WEB, "assets", "data.js"), encoding="utf-8").read()
DATA = json.loads(data_js[data_js.index("=") + 1: data_js.rindex(";")])
APP = open(os.path.join(WEB, "assets", "app.js"), encoding="utf-8").read()

new, orig, sysq, alg, lab = DATA["newQuestions"], DATA["origQuestions"], DATA.get("sysQuestions", []), DATA["algQuestions"], DATA["labQuestions"]
topics, notes = DATA["topics"], DATA["notes"]
allq = new + orig + sysq + alg + lab
qmap = {q["id"]: q for q in allq}
errors, warnings = [], []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def norm(s):
    return re.sub(r"[\s`*_#>.，。；：、（）()\[\]【】\"'“”‘’]+", "", s or "").lower()


# 1) 计数与 ID
if len(allq) != len(qmap):
    err("题目 ID 重复")
expect = {"new": 104, "orig": 30, "sys": 39, "alg": 30,
          "lab": 43 + sum(1 for q in lab if q.get("module") == "ai")}
got = {"new": len(new), "orig": len(orig), "sys": len(sysq), "alg": len(alg), "lab": len(lab)}
for k in expect:
    if expect[k] != got[k]:
        err(f"{k} 题数 {got[k]} != {expect[k]}")
if len(topics) != 50:
    err(f"精讲卡 {len(topics)} != 50")
if len(notes) != 16:
    err(f"讲义 {len(notes)} != 16")

# 2) 字段完整性
types, styles, diff = Counter(), Counter(), Counter()
for q in allq:
    qid = q["id"]
    for f in ("stem", "explain", "stemHtml", "explainHtml", "bank", "type", "style"):
        if not q.get(f):
            err(f"{qid} 缺字段 {f}")
    types[q["type"]] += 1
    styles[q["style"]] += 1
    diff[q["difficulty"]] += 1
    if len(q.get("explain", "")) < 25:
        warn(f"{qid} 解析过短（{len(q.get('explain', ''))}）")
    if q["type"] == "choice":
        if len(q.get("options") or []) not in (2, 4) or not (0 <= q.get("answer_index", -1) < len(q["options"])):
            err(f"{qid} 选项/答案下标非法")
    elif q["type"] == "fill":
        if not q.get("accepted") or not q.get("answer"):
            err(f"{qid} 填空缺 accepted/answer")
    elif q["type"] == "self":
        if not q.get("answer"):
            err(f"{qid} 自评缺 answer")
    else:
        err(f"{qid} 未知 type {q['type']}")

# 2b) 系统卷专项：两套卷、分值、逐题核验字段、重复标注
for p in DATA.get("sysPapers", []):
    if not p.get("title") or not p.get("summary"):
        err(f"系统卷 paper {p.get('id')} 缺标题/说明")
if len(sysq) != 39:
    err(f"系统卷题数 {len(sysq)} != 39")
else:
    sp = Counter(q.get("paper") for q in sysq)
    if sp != Counter({1: 16, 2: 23}):
        err(f"系统卷分卷题数异常 {dict(sp)}")
    for q in sysq:
        if not q.get("paperLabel") or not q.get("topic") or not q.get("score"):
            err(f"{q['id']} 系统卷元数据不全")
        if q.get("dupOf") and q["dupOf"] not in qmap:
            err(f"{q['id']} dupOf 引用不存在 {q['dupOf']}")
        if len(q.get("explain", "")) < 150:
            warn(f"{q['id']} 系统卷解析偏短（{len(q.get('explain', ''))}）")
        if "核验结论" not in q.get("explain", ""):
            warn(f"{q['id']} 系统卷解析缺核验结论")

# 3) 重复题（题干归一化后前 80 字）；显式标注 dupOf 的（含系统卷同题）不再告警
seen = {}
for q in allq:
    key = norm(q["stem"])[:80]
    if len(key) >= 12:
        if key in seen:
            prev = qmap[seen[key]]
            marked = q.get("dupOf") in (prev["id"], q["id"]) or prev.get("dupOf") in (prev["id"], q["id"]) or (q["bank"] == "sys" and prev["bank"] == "sys")
            if not marked:
                warn(f"疑似重复题干：{seen[key]} 与 {q['id']}")
        else:
            seen[key] = q["id"]

# 4) 模块覆盖
for name, qs, nmod in (("alg", alg, 10), ("lab", lab, 12 + (1 if any(q.get("module") == "ai" for q in lab) else 0))):
    mc = Counter(q.get("module") for q in qs)
    if len(mc) != nmod:
        err(f"{name} 模块数 {len(mc)} != {nmod}")
    for m, c in mc.items():
        if c < 2:
            warn(f"{name}/{m} 仅 {c} 题")
        if not all(q.get("moduleLabel") for q in qs if q.get("module") == m):
            err(f"{name}/{m} 缺 moduleLabel")

# 5) 精讲与讲义
for t in topics:
    for f in ("title", "one", "explain", "explainHtml", "code", "pitfalls", "exams"):
        if not t.get(f):
            err(f"精讲 {t['id']} 缺 {f}")
    if t.get("id", "")[:1].isdigit() and not t.get("linkedNew"):
        warn(f"精讲 {t['id']} 没有关联新题")
if len({t["chapter"] for t in topics if str(t["id"][0]).isdigit()}) != 8:
    err("精讲章节不是 1..8")
for n in notes:
    if not n.get("html") or not n.get("plain"):
        err(f"讲义 {n['id']} 内容为空")
    if "<h1" in n["html"]:
        warn(f"讲义 {n['id']} 正文仍含 h1")

# 6) 诊断 / 准入清单引用校验（从 app.js 读取数组）
def js_ids(name):
    m = re.search(r"const\s+" + name + r"\s*=\s*\[(.*?)\];", APP, re.S)
    return re.findall(r"'([^']+)'", m.group(1)) if m else []

diag = js_ids("DIAG_IDS")
must = js_ids("MUST_IDS")
if len(diag) != 16 or len(set(diag)) != 16:
    err(f"DIAG_IDS 数量异常 {len(diag)}")
for i in diag:
    if i not in qmap:
        err(f"DIAG_IDS 引用不存在 {i}")
    elif qmap[i]["type"] != "choice":
        err(f"DIAG_IDS 非单选 {i}")
if Counter(qmap[i]["chapter"] for i in diag if i in qmap) != Counter({c: 2 for c in range(1, 9)}):
    err("诊断章节分布不是每章 2 题")
if len(must) != 31 or len(set(must)) != 31:
    err(f"MUST_IDS 数量异常 {len(must)}")
for i in must:
    if i not in qmap:
        err(f"MUST_IDS 引用不存在 {i}")
must_bank = Counter(qmap[i]["bank"] for i in must if i in qmap)
sys_explain = [len(q.get("explain", "")) for q in sysq]
if sys_explain:
    print("系统卷解析均长", round(sum(sys_explain) / len(sys_explain)), "字（min", min(sys_explain), "max", max(sys_explain), "）")

# 7) 算法/基础题样本与代码覆盖
sample_stats = {}
for name, qs in (("alg", alg), ("lab", lab)):
    with_code = with_in = with_out = 0
    for q in qs:
        code = bool(re.search(r"```c\r?\n", q.get("answer", "")))
        mi = bool(re.search(r"(?:样例输入|输入)[：:]\s*\n?```(?:text|c)?\r?\n", q.get("stem", "")))
        mo = bool(re.search(r"(?:样例输出|期望输出)[：:]\s*\n?```(?:text|c)?\r?\n", q.get("stem", "")))
        with_code += code; with_in += mi; with_out += mo
        if code and not mo and q["style"] != "改错":
            warn(f"{q['id']} 有参考代码但没有样例输出")
    sample_stats[name] = (with_code, with_in, with_out)

print("== C Sprint 数据审计 ==")
print("题量", got, "总计", len(allq))
print("题型", dict(types))
print("风格", dict(styles))
print("难度", dict(sorted(diff.items())))
print("算法模块", dict(Counter(q["module"] for q in alg)))
print("基础模块", dict(Counter(q["module"] for q in lab)))
print("诊断", len(diag), "题；准入必做", len(must), "题", dict(must_bank))
print("样本/代码覆盖 alg(code,in,out)=", sample_stats["alg"], "lab=", sample_stats["lab"])
print("正文", DATA["meta"]["stats"]["bodyChars"], "字符；讲义", len(notes), "份")
if warnings:
    print("WARN", len(warnings))
    for w in warnings[:20]:
        print("  -", w)
if errors:
    print("ERROR", len(errors))
    for e in errors[:30]:
        print("  -", e)
    sys.exit(1)
print("OK 无硬错误")
