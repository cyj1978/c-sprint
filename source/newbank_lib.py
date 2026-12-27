# -*- coding: utf-8 -*-
"""新题库构造器：每个考点组恰好 2 道不同考法的题。"""


def C(diff, stem, options, ans, explain, pitfall=""):
    assert len(options) == 4
    return {"style": "单选", "type": "choice", "difficulty": diff, "stem": stem,
            "options": options, "answer_index": ans, "explain": explain, "pitfall": pitfall}


def J(diff, stem, ans, explain, pitfall=""):
    return {"style": "判断", "type": "choice", "difficulty": diff, "stem": stem,
            "options": ["正确", "错误"], "answer_index": 0 if ans else 1,
            "explain": explain, "pitfall": pitfall}


def F(diff, stem, accepted, answer, explain, pitfall=""):
    assert accepted and answer
    return {"style": "填空", "type": "fill", "difficulty": diff, "stem": stem,
            "accepted": accepted, "answer": answer, "explain": explain, "pitfall": pitfall}


def S(style, diff, stem, answer, explain="", pitfall=""):
    assert style in ("读程序", "改错", "程序填空", "编程", "简答", "填空"), style
    return {"style": style, "type": "self", "difficulty": diff, "stem": stem,
            "answer": answer, "explain": explain, "pitfall": pitfall}


def build(groups):
    out = []
    for topic, qs in groups:
        assert len(qs) == 2, topic
        for i, q in enumerate(qs):
            q = dict(q)
            q["id"] = f"n-{topic}-{'ab'[i]}"
            q["group"] = topic
            q["topic"] = topic
            q["chapter"] = int(topic.split("-")[0]) if topic[0].isdigit() else 9
            if topic[0] == "L":
                q["stage"] = "蓝桥进阶"
            out.append(q)
    return out
