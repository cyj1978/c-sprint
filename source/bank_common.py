# -*- coding: utf-8 -*-
"""新题库的构造辅助函数。每道题必须属于一个考点组（group=topic），同组包含两种不同考法。"""


def choice(qid, topic, diff, stem, options, ans, explain, pitfall=""):
    assert len(options) == 4 and 0 <= ans < 4, qid
    return {
        "id": qid, "group": topic, "topic": topic, "style": "单选", "type": "choice",
        "difficulty": diff, "stem": stem, "options": options, "answer_index": ans,
        "explain": explain, "pitfall": pitfall,
    }


def judge(qid, topic, diff, stem, ans, explain, pitfall=""):
    return {
        "id": qid, "group": topic, "topic": topic, "style": "判断", "type": "choice",
        "difficulty": diff, "stem": stem, "options": ["正确", "错误"],
        "answer_index": 0 if ans else 1, "explain": explain, "pitfall": pitfall,
    }


def fill(qid, topic, diff, stem, accepted, answer, explain, pitfall=""):
    assert accepted and answer, qid
    return {
        "id": qid, "group": topic, "topic": topic, "style": "填空", "type": "fill",
        "difficulty": diff, "stem": stem, "accepted": accepted, "answer": answer,
        "explain": explain, "pitfall": pitfall,
    }


def selfq(qid, topic, style, diff, stem, answer, explain="", pitfall=""):
    assert style in ("读程序", "改错", "程序填空", "编程", "简答", "填空"), qid
    return {
        "id": qid, "group": topic, "topic": topic, "style": style, "type": "self",
        "difficulty": diff, "stem": stem, "answer": answer, "explain": explain,
        "pitfall": pitfall,
    }
