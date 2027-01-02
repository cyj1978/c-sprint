# -*- coding: utf-8 -*-
"""合并题库/精讲/复习资料，校验一致性，预渲染 Markdown，并生成 assets/data.js。

用法（在 c-sprint 目录）：
    python tools/build_data.py
"""
import html
import json
import os
import re
import sys
from collections import Counter, defaultdict
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
SRC = os.path.join(WEB, "source")
NOTES = os.path.join(SRC, "notes")
sys.path.insert(0, SRC)

import markdown  # noqa: E402

import alg_bank  # noqa: E402
import alg_bank_b  # noqa: E402
import exam_bank  # noqa: E402
import ai_bank  # noqa: E402  AI 双验证准入新题（由 ai_web_bank_update 生成）
import found_bank  # noqa: E402
import lab_bank  # noqa: E402
import bank_extra  # noqa: E402
import bank_new_a  # noqa: E402
import bank_new_b  # noqa: E402
import orig_bank  # noqa: E402
import sys_bank  # noqa: E402
import topics_a  # noqa: E402
import topics_b  # noqa: E402

VERSION = "2.7.0"
UPDATED = "2026-12-28"
# 2026-12-27 用户确认取消 20 万字硬上限：保留统计，不再拦截构建
MAX_CHARS = None

CHAPTERS = list(topics_a.CHAPTERS) + [
    {"id": 9, "short": "蓝桥进阶", "title": "蓝桥杯竞赛进阶", "subtitle": "选做拓展：枚举、前缀和、二分、DFS、DP"},
]
CHAPTER_MAP = {c["id"]: c for c in CHAPTERS}

NOTE_META = [
    ("plan", "总纲与目标", "总纲与目标", "路线图 · 目标分析 · 时间分配", "00_总纲与目标.md", "plan"),
    ("bridge", "基础衔接", "基础衔接路线：从零基础到 C 熟练", "6 个台阶 · 名校/实验室准入对标 · 以题带学 · 过关标准与 8 周节奏", "基础衔接路线.md", "foundation"),
    ("ch1", "第1章", "程序设计和 C 语言", "编译链接、程序结构、标识符与书写规范", "ch1.md", "chapter"),
    ("ch2", "第2章", "算法", "特性、流程图、三种基本结构与复杂度直觉", "ch2.md", "chapter"),
    ("ch3", "第3章", "顺序结构程序设计", "数据类型、运算符、表达式与输入输出", "ch3.md", "chapter"),
    ("ch4", "第4章", "选择结构程序设计", "关系逻辑、if、条件运算符与 switch", "ch4.md", "chapter"),
    ("ch5", "第5章", "循环结构程序设计", "三种循环、跳转、嵌套与循环算法", "ch5.md", "chapter"),
    ("ch6", "第6章", "数组", "一维/二维数组、字符串、排序与查找", "ch6.md", "chapter"),
    ("ch7", "第7章", "函数", "定义调用、递归、作用域与存储类别", "ch7.md", "chapter"),
    ("ch8", "第8章", "指针（8.1～8.2）", "地址、解引用、指针作函数参数", "ch8.md", "chapter"),
    ("contest", "蓝桥专项", "蓝桥专项：从 C 语法到竞赛得分", "赛制、复杂度、高频模板、部分分、国赛算法地图与 16 周路线", "蓝桥专项.md", "contest"),
    ("stdlib", "标准库", "C 标准库速查：头文件、函数签名与坑", "格式符、stdio/stdlib/string/ctype/math/stdint/assert/errno 常用库", "C标准库速查.md", "special"),
    ("embedded", "嵌入式", "嵌入式 C 实战：volatile、寄存器、环形缓冲与状态机", "集成专业 L2～L3：位运算、结构体布局、中断共享、蓝桥嵌入式", "嵌入式C专项.md", "special"),
    ("quick", "考前速查", "考前速查：进考场前 30 分钟看这一页", "全部高频结论与易错点速查", "考前速查.md", "quick"),
    ("ext", "扩展地图", "扩展地图：8.3 以后、第9～12章与现代 C", "指针进阶、结构体、文件、位运算、现代 C 与实验室路线", "ext.md", "ext"),
    ("sources", "来源与校订", "来源与校订说明", "参考来源、校订口径、版权与可回退说明", "来源与校订.md", "sources"),
]

NOTE_GROUPS = [
    {"id": "plan", "title": "先看路线", "desc": "这套资料怎么用、三个阶段目标与每日节奏"},
    {"id": "foundation", "title": "基础衔接", "desc": "从零基础到 C 熟练：6 个台阶、站内/外部资料、过关标准与 8 周节奏"},
    {"id": "chapter", "title": "章节讲义（第1～8章）", "desc": "比精讲卡更完整的系统讲义，适合成块复习"},
    {"id": "contest", "title": "竞赛强化", "desc": "蓝桥杯 C/C++ 赛道：规则趋势、模板、国赛算法地图与训练计划"},
    {"id": "special", "title": "速查与专项", "desc": "C 标准库速查 + 集成电路/嵌入式 C 实战"},
    {"id": "quick", "title": "考前速查", "desc": "进考场前最后过一遍：规则、格式、陷阱、清单"},
    {"id": "ext", "title": "拓展与实验", "desc": "8.3 以后、第9～12章、现代 C 与实验室功底"},
    {"id": "sources", "title": "来源与说明", "desc": "资料出处、校订记录、版权与回退"},
]

MD_EXT = ["tables", "fenced_code", "sane_lists"]
md_engine = markdown.Markdown(extensions=MD_EXT)


def prep_md(text):
    """Python-Markdown 要求列表前有空行；这里在紧贴段落的顶层列表项前补一行空行。"""
    lines = (text or "").replace("\r\n", "\n").split("\n")
    out, in_fence = [], False
    for ln in lines:
        if ln.strip().startswith("```"):
            in_fence = not in_fence
            out.append(ln)
            continue
        if (not in_fence and re.match(r"^(?:[-*+]|\d+[.)])\s+", ln) and out
                and out[-1].strip() and not re.match(r"^(?:[-*+]|\d+[.)])\s+", out[-1])
                and not out[-1].lstrip().startswith(("|", ">")) and not out[-1].lstrip().startswith("```")):
            out.append("")
        out.append(ln)
    return "\n".join(out)


def md(text):
    md_engine.reset()
    return md_engine.convert(prep_md(text))


class _Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        if tag in ("p", "div", "li", "tr", "br", "h1", "h2", "h3", "h4", "pre", "blockquote", "td", "th"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip:
            self.skip -= 1
        if tag in ("p", "div", "li", "tr", "h1", "h2", "h3", "h4", "pre", "blockquote", "td", "th"):
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def text_of(fragment):
    p = _Text()
    p.feed(fragment or "")
    s = html.unescape("".join(p.parts))
    s = re.sub(r"[ \t\r\f\v]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n", s)
    return s.strip()


HAN_RE = re.compile(r"[\u4e00-\u9fff]")
CODE_LINE = re.compile(
    r"""^\s*(?:
        \#\s*(?:include|define|undef|if|ifdef|ifndef|elif|else|endif|pragma|error)\b
      | /\* | \* | //
      | (?:int|void|char|double|float|long|short|unsigned|signed|struct|union|enum|const|static|register|extern|volatile|typedef|return|break|continue|for|while|do|if|else|switch|case|default|goto|sizeof)\b
      | [{}]
      | [A-Za-z_]\w*(?:\s*\[[^\]]*\])?(?:\.\w+|->\w+)?\s*(?:[-+*/%&|^]?=|\+\+|--)
      | (?:printf|scanf|puts|putchar|getchar|strlen|strcpy|strncpy|strcat|strcmp|memset|malloc|free|qsort|fopen|fclose|fgets|fprintf|fscanf)\s*\(
      | [A-Za-z_]\w*\s*\([^;{}]*\)\s*[;{)]
    )""",
    re.X,
)
FENCE_RE = re.compile(r"```([A-Za-z0-9_+-]*)\n(.*?)```", re.S)


def inline_md(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    return s


def _plain_block(text):
    lines = [ln.strip() for ln in text.strip("\n").split("\n")]
    return "<p>" + "<br>".join(inline_md(ln) for ln in lines if ln != "") + "</p>"


def qmd(text):
    """题目/解析用渲染：支持 ``` 围栏代码 + 自动识别裸代码行 + 行内 markdown。"""
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n")
    out = []
    pos = 0
    for m in FENCE_RE.finditer(text):
        before = text[pos:m.start()]
        if before.strip():
            out.append(_render_bare(before))
        lang = m.group(1) or "c"
        code = html.escape(m.group(2).rstrip("\n"), quote=False)
        out.append(f'<pre class="code" data-lang="{html.escape(lang)}"><code>{code}</code></pre>')
        pos = m.end()
    tail = text[pos:]
    if tail.strip():
        out.append(_render_bare(tail))
    return "\n".join(out) if out else ""


def _render_bare(text):
    lines = text.split("\n")
    blocks, buf, mode = [], [], None

    def flush():
        nonlocal buf, mode
        if not buf:
            return
        if mode == "code":
            body = "\n".join(buf).strip("\n")
            if body.strip():
                blocks.append('<pre class="code"><code>' + html.escape(body, quote=False) + "</code></pre>")
        else:
            joined = "\n".join(buf).strip()
            if joined:
                blocks.append(_plain_block(joined))
        buf, mode = [], None

    for ln in lines:
        if not ln.strip():
            flush()
            continue
        # Markdown bold paragraphs (**...**) must stay prose; bare C comment/deref lines still classify as code.
        is_code = (not ln.lstrip().startswith("**")) and bool(CODE_LINE.match(ln))
        if mode is None:
            mode = "code" if is_code else "text"
        elif is_code != (mode == "code"):
            flush()
            mode = "code" if is_code else "text"
        buf.append(ln)
    flush()
    return "\n".join(blocks)


def norm_question(q, bank):
    q = dict(q)
    q["bank"] = bank
    if bank == "orig":
        q["id"] = f"o-{q['no']:02d}"
        q["group"] = q.get("topic") or ""
    if bank == "sys":
        q["id"] = f"s{q['paper']}-{q['no']:02d}"
        q["group"] = q.get("topic") or ""
        q["paperLabel"] = "卷一" if q["paper"] == 1 else "卷二"
    if bank in ("alg", "lab"):
        q["group"] = q.get("module") or ""
    if q.get("type") == "choice" and not q.get("answer"):
        q["answer"] = "答案：" + "ABCD"[q["answer_index"]] + "。"
    if "stem" in q:
        q["stemHtml"] = qmd(q["stem"])
    if q.get("options"):
        q["optionsHtml"] = [inline_md(o) for o in q["options"]]
    for k in ("answer", "explain", "pitfall", "point"):
        if isinstance(q.get(k), str):
            q[k + "Html"] = qmd(q[k])
    q.pop("raw_section", None)
    return q


def check_topics(topics):
    ids = [t["id"] for t in topics]
    assert len(ids) == len(set(ids)) == 50, f"topics={len(ids)} unique={len(set(ids))}"
    for t in topics:
        for k in ("id", "title", "one", "explain", "code", "pitfalls", "exams"):
            assert t.get(k), f"topic {t.get('id')} missing {k}"
        assert isinstance(t.get("chapter"), int), f"topic {t.get('id')} missing chapter"
        assert t["chapter"] in CHAPTER_MAP, t["id"]
        t["title"] = t["title"].strip()
    real = [t for t in topics if str(t["id"][0]).isdigit()]
    assert len(real) == 47, len(real)
    return real


def check_questions(new_qs, orig_qs, topic_ids):
    nid = [q["id"] for q in new_qs]
    assert len(nid) == len(set(nid)) == 104, len(nid)
    core = [q for q in new_qs if q["bank"] == "new" and q["chapter"] != 9]
    extra = [q for q in new_qs if q["chapter"] == 9]
    assert len(core) == 94 and len(extra) == 10, (len(core), len(extra))
    groups = defaultdict(list)
    for q in core:
        groups[q["group"]].append(q)
    assert len(groups) == 47, len(groups)
    for g, qs in groups.items():
        assert g in topic_ids, f"missing topic {g}"
        assert len(qs) == 2, g
        assert qs[0]["style"] != qs[1]["style"], f"same style {g}"
    for q in new_qs:
        for k in ("stem", "answer", "explain"):
            assert q.get(k), f"{q['id']} missing {k}"
        if q["type"] == "choice":
            assert len(q.get("options") or []) in (2, 4), q["id"]
            assert 0 <= q["answer_index"] < len(q["options"]), q["id"]
        if q["type"] == "fill":
            assert q.get("accepted") and q.get("answer"), q["id"]
        if q["chapter"] != 9:
            assert 1 <= q["chapter"] <= 8, q["id"]
    extra_groups = defaultdict(list)
    for q in extra:
        extra_groups[q["group"]].append(q)
    assert len(extra_groups) == 5
    for g, qs in extra_groups.items():
        assert len(qs) == 2 and qs[0]["style"] != qs[1]["style"], g

    oids = [q["id"] for q in orig_qs]
    assert len(oids) == len(set(oids)) == 30, len(oids)
    assert [q["no"] for q in orig_qs] == list(range(1, 31))
    for q in orig_qs:
        if q["type"] == "choice":
            assert len(q["options"]) == 4 and 0 <= q["answer_index"] < 4, q["id"]
            for alt in q.get("alt_indexes", []):
                assert 0 <= alt < 4, q["id"]
        if q["type"] == "fill":
            assert q.get("accepted") and q.get("answer"), q["id"]
        if q["type"] == "self":
            assert q.get("answer"), q["id"]
    q20 = orig_qs[19]
    assert q20["answer_index"] == 0 and q20.get("alt_indexes") == [3]
    q29 = orig_qs[28]
    assert q29["type"] == "choice" and q29["answer_index"] == 3


def check_sys(qs, papers, existing_ids):
    ids = [q["id"] for q in qs]
    assert len(ids) == len(set(ids)) == 39, len(ids)
    by_paper = defaultdict(list)
    for q in qs:
        by_paper[q["paper"]].append(q)
    assert sorted(by_paper) == [1, 2], sorted(by_paper)
    assert [len(by_paper[p]) for p in (1, 2)] == [16, 23], [len(by_paper[p]) for p in (1, 2)]
    for p in (1, 2):
        assert [q["no"] for q in by_paper[p]] == list(range(1, len(by_paper[p]) + 1)), p
    assert len(papers) == 2 and [p["id"] for p in papers] == [1, 2]
    for p, expect_n, expect_score in ((1, 16, 100), (2, 23, 100)):
        total = 0
        for q in by_paper[p]:
            pts = int(str(q.get("score", "0")).replace("分", ""))
            total += pts
        assert total == expect_score, (p, total)
    for q in qs:
        for k in ("stem", "answer", "explain", "topic", "score"):
            assert q.get(k), f"{q['id']} missing {k}"
        assert q["style"] in ("单选", "填空", "读程序", "编程", "简答", "程序填空"), q["id"]
        assert 1 <= q["difficulty"] <= 3, q["id"]
        assert 1 <= q["chapter"] <= 8, q["id"]
        assert len(q.get("explain", "")) >= 150, (q["id"], len(q.get("explain", "")))
        if q["type"] == "choice":
            assert len(q.get("options") or []) == 4 and 0 <= q["answer_index"] < 4, q["id"]
        elif q["type"] == "fill":
            assert q.get("accepted") and q.get("answer"), q["id"]
        elif q["type"] == "self":
            assert q.get("answer"), q["id"]
        else:
            raise AssertionError((q["id"], q["type"]))
        if q.get("dupOf"):
            assert q["dupOf"] in existing_ids, (q["id"], q["dupOf"])
    # 两卷相同题（main 填空）是有意保留，已在解析中说明
    assert sum(1 for q in qs if q.get("dupOf")) == 16


def check_alg(qs, modules):
    mids = [m["id"] for m in modules]
    assert len(mids) == len(set(mids)) == 10, mids
    assert len(qs) == 30, len(qs)
    ids = [q["id"] for q in qs]
    assert len(ids) == len(set(ids)) == 30
    by_m = defaultdict(list)
    for q in qs:
        assert q["module"] in mids, q["id"]
        assert q.get("moduleLabel"), q["id"]
        by_m[q["module"]].append(q)
        for k in ("stem", "explain"):
            assert q.get(k), f"{q['id']} missing {k}"
        if q["type"] == "choice":
            assert len(q.get("options") or []) == 4 and 0 <= q["answer_index"] < 4, q["id"]
        elif q["type"] == "fill":
            assert q.get("accepted") and q.get("answer"), q["id"]
        else:
            assert q["type"] == "self" and q.get("answer"), q["id"]
        assert q["style"] in ("编程", "读程序", "单选", "填空", "程序填空"), q["id"]
        assert 1 <= q["difficulty"] <= 3, q["id"]
    for m in mids:
        assert len(by_m[m]) == 3, (m, len(by_m[m]))


def check_lab(qs, modules):
    mids = [m["id"] for m in modules]
    base_mids = [m for m in mids if m != "ai"]
    assert len(mids) == len(set(mids)), mids
    assert len(base_mids) == 12, base_mids
    base_qs = [q for q in qs if q.get("module") != "ai"]
    assert len(base_qs) == 43, len(base_qs)
    ids = [q["id"] for q in qs]
    assert len(ids) == len(set(ids)), "lab question ids not unique"
    by_m = defaultdict(list)
    for q in qs:
        assert q["module"] in mids, q["id"]
        assert q.get("moduleLabel"), q["id"]
        by_m[q["module"]].append(q)
        for k in ("stem", "explain"):
            assert q.get(k), f"{q['id']} missing {k}"
        if q["module"] == "exam" and q["type"] == "choice":
            assert len(q.get("options") or []) in (2, 4) and 0 <= q["answer_index"] < len(q["options"]), q["id"]
        elif q["module"] == "ai":
            # AI 双验证新题统一为四选一单选
            assert q["type"] == "choice", q["id"]
            assert len(q.get("options") or []) == 4 and 0 <= q["answer_index"] < 4, q["id"]
        else:
            assert q["type"] == "self" and q.get("answer"), q["id"]
        assert q["style"] in ("编程", "改错", "读程序", "程序填空", "判断", "单选"), q["id"]
        assert 1 <= q["difficulty"] <= 3, q["id"]
    assert [len(by_m[m]) for m in base_mids] == [3, 2, 3, 2, 2, 4, 2, 3, 2, 2, 2, 16], [len(by_m[m]) for m in base_mids]


def han_count(s):
    return len(HAN_RE.findall(s))


def main():
    topics_src = topics_a.TOPICS_A + topics_b.TOPICS_B
    check_topics(topics_src)
    new_raw = bank_new_a.QUESTIONS_A + bank_new_b.QUESTIONS_B + bank_extra.QUESTIONS_EXTRA
    orig_raw = orig_bank.QUESTIONS
    new_qs = [norm_question(q, "new") for q in new_raw]
    orig_qs = [norm_question(q, "orig") for q in orig_raw]
    sys_qs = [norm_question(q, "sys") for q in sys_bank.QUESTIONS]
    alg_qs = [norm_question(q, "alg") for q in alg_bank.QUESTIONS + alg_bank_b.QUESTIONS_B]
    lab_qs = [norm_question(q, "lab") for q in found_bank.FOUND_QUESTIONS + lab_bank.QUESTIONS + exam_bank.QUESTIONS + ai_bank.AI_QUESTIONS]
    lab_modules = found_bank.FOUND_MODULES + lab_bank.LAB_MODULES + [exam_bank.MODULE, ai_bank.AI_MODULE]
    topic_ids = {t["id"] for t in topics_src}
    check_questions(new_qs, orig_qs, topic_ids)
    existing_ids = {q["id"] for q in new_qs + orig_qs + alg_qs + lab_qs}
    check_sys(sys_qs, sys_bank.PAPERS, existing_ids)
    check_alg(alg_qs, alg_bank.ALG_MODULES)
    check_lab(lab_qs, lab_modules)

    # 关联题目
    by_group = defaultdict(list)
    for q in new_qs:
        by_group[q["group"]].append(q["id"])
    for q in new_qs:
        if q["chapter"] == 9:
            q["sibling"] = ""
        else:
            sib = [x for x in by_group[q["group"]] if x != q["id"]]
            q["sibling"] = sib[0] if sib else ""
        q["topicCard"] = q["group"] if q["group"] in topic_ids else ""
    for q in orig_qs:
        q["topicCard"] = q["topic"] if q["topic"] in topic_ids else ""
        q["relatedNew"] = by_group.get(q["topic"], [])
        q["sibling"] = ""
    for q in sys_qs:
        q["topicCard"] = q["topic"] if q["topic"] in topic_ids else ""
        q["relatedNew"] = by_group.get(q["topic"], [])
        q["sibling"] = ""
    for q in alg_qs + lab_qs:
        q["sibling"] = ""
        q["topicCard"] = ""
        q["relatedNew"] = []

    topics = []
    for t in topics_src:
        t = dict(t)
        t["explainHtml"] = md(t["explain"])
        t["plain"] = text_of(t["explainHtml"]) + " " + t["one"] + " " + t["title"]
        t["linkedNew"] = by_group.get(t["id"], [])
        t["linkedOrig"] = [q["id"] for q in orig_qs if q["topic"] == t["id"]]
        topics.append(t)

    notes = []
    for nid, label, _, sub, fn, group in NOTE_META:
        path = os.path.join(NOTES, fn)
        assert os.path.exists(path), f"missing note: {path}"
        with open(path, encoding="utf-8") as f:
            raw = f.read()
        m = re.match(r"^#\s+(.+?)\s*$", raw, re.M)
        title = m.group(1).strip() if m else label
        body_html = md(raw)
        # 标题已在页头显示，去掉正文中重复的首个 h1
        body_html = re.sub(r"^\s*<h1[^>]*>.*?</h1>\s*", "", body_html, count=1, flags=re.S)
        plain = text_of(body_html)
        notes.append({
            "id": nid, "label": label, "title": title, "sub": sub, "group": group,
            "html": body_html, "plain": plain,
            "chars": len(re.sub(r"\s+", "", plain)),
            "han": han_count(plain),
            "minutes": max(1, round(len(plain) / 380)),
        })

    # 正文字符统计：只计用户可见正文（不含 HTML/JS/CSS 与界面标签）
    stat = {"topics": 0, "new": 0, "orig": 0, "sys": 0, "alg": 0, "lab": 0, "notes": 0}
    for t in topics:
        parts = [t["title"], t["one"], text_of(t["explainHtml"]), t["code"]]
        parts += t["pitfalls"] + t["exams"]
        stat["topics"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for q in new_qs:
        parts = [text_of(q["stemHtml"]), text_of(q["answerHtml"]), text_of(q["explainHtml"]), text_of(q.get("pitfallHtml", ""))]
        parts += [text_of(o) for o in q.get("optionsHtml", [])]
        stat["new"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for q in orig_qs:
        parts = [text_of(q["stemHtml"]), text_of(q["answerHtml"]), text_of(q["explainHtml"]), q.get("point", "")]
        parts += [text_of(o) for o in q.get("optionsHtml", [])]
        stat["orig"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for q in sys_qs:
        parts = [text_of(q["stemHtml"]), text_of(q["answerHtml"]), text_of(q["explainHtml"]), text_of(q.get("pitfallHtml", ""))]
        parts += [text_of(o) for o in q.get("optionsHtml", [])]
        stat["sys"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for q in alg_qs:
        parts = [text_of(q["stemHtml"]), text_of(q["answerHtml"]), text_of(q["explainHtml"]), text_of(q.get("pitfallHtml", ""))]
        parts += [text_of(o) for o in q.get("optionsHtml", [])]
        stat["alg"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for q in lab_qs:
        parts = [text_of(q["stemHtml"]), text_of(q["answerHtml"]), text_of(q["explainHtml"]), text_of(q.get("pitfallHtml", ""))]
        parts += [text_of(o) for o in q.get("optionsHtml", [])]
        stat["lab"] += len(re.sub(r"\s+", "", "\n".join(parts)))
    for n in notes:
        stat["notes"] += len(re.sub(r"\s+", "", n["plain"]))
    # 站内首页/演练场示例/界面说明等静态正文估算为 3000 字
    stat["static"] = 3000
    total = sum(stat.values())
    if MAX_CHARS:
        assert total <= MAX_CHARS, f"正文 {total} 超过上限 {MAX_CHARS}"

    all_plain = " ".join(
        [text_of(t["explainHtml"]) + " " + t["one"] + " " + t["title"] for t in topics]
        + [text_of(n["plain"]) for n in notes]
    )
    data = {
        "meta": {
            "name": "C Sprint",
            "version": VERSION,
            "updated": UPDATED,
            "origNote": orig_bank.ORIG_NOTE,
            "stats": {
                "topics": len(topics),
                "methodTopics": len([t for t in topics if t["chapter"] == 0]),
                "newCore": len([q for q in new_qs if q["chapter"] != 9]),
                "newExtra": len([q for q in new_qs if q["chapter"] == 9]),
                "newTotal": len(new_qs),
                "orig": len(orig_qs),
                "sys": len(sys_qs),
                "sysPapers": len(sys_bank.PAPERS),
                "alg": len(alg_qs),
                "lab": len(lab_qs),
                "notes": len(notes),
                "totalQuestions": len(new_qs) + len(orig_qs) + len(sys_qs) + len(alg_qs) + len(lab_qs),
                "bodyChars": total,
                "hanChars": han_count(all_plain),
                "budget": MAX_CHARS,
                "breakdown": stat,
            },
        },
        "chapters": CHAPTERS,
        "topics": topics,
        "newQuestions": new_qs,
        "origQuestions": orig_qs,
        "sysQuestions": sys_qs,
        "sysPapers": sys_bank.PAPERS,
        "sysNote": sys_bank.SYS_NOTE,
        "algQuestions": alg_qs,
        "algModules": alg_bank.ALG_MODULES,
        "labQuestions": lab_qs,
        "labModules": lab_modules,
        "notes": notes,
        "noteGroups": NOTE_GROUPS,
    }

    os.makedirs(os.path.join(WEB, "assets"), exist_ok=True)
    out_path = os.path.join(WEB, "assets", "data.js")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* 自动生成，请修改 source/ 后运行 python tools/build_data.py */\n")
        f.write("window.C_DATA=" + payload + ";\n")

    # 供 build_offline/README 使用
    with open(os.path.join(WEB, "assets", "build-stats.json"), "w", encoding="utf-8") as f:
        json.dump({"version": VERSION, "updated": UPDATED, "stats": data["meta"]["stats"], "notes": [
            {"id": n["id"], "title": n["title"], "chars": n["chars"], "han": n["han"]} for n in notes]},
            f, ensure_ascii=False, indent=2)

    print("OK  data.js", f"{os.path.getsize(out_path) / 1024:.1f} KB")
    print("    正文合计", total, "(无硬上限) 汉字", data["meta"]["stats"]["hanChars"])
    for k, v in stat.items():
        print(f"    {k:8s} {v}")
    print("    新题", len(new_qs), "原卷", len(orig_qs), "系统卷", len(sys_qs), "算法题", len(alg_qs), "实验室题", len(lab_qs), "精讲", len(topics), "讲义", len(notes))
    print("    讲义明细", " ".join(f"{n['id']}:{n['chars']}" for n in notes))


if __name__ == "__main__":
    main()
