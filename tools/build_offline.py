# -*- coding: utf-8 -*-
"""把 c-sprint 打包成完全自包含的离线单文件 HTML（仅用 Python 标准库）。

用法（在 c-sprint 目录下）：
    python tools/build_offline.py

输出：
  - c-sprint/offline.html
  - 项目根目录/C语言速刷_手机离线版.html
  - 项目根目录/C语言速刷_手机离线版.zip
"""
import os
import re
import zipfile

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(WEB)
OUT_WEB = os.path.join(WEB, "offline.html")
OUT_ROOT = os.path.join(ROOT, "C语言速刷_手机离线版.html")
OUT_ZIP = os.path.join(ROOT, "C语言速刷_手机离线版.zip")


def read(rel):
    with open(os.path.join(WEB, rel), encoding="utf-8") as f:
        return f.read()


html = read("index.html")

# 1) 去掉 PWA 外链（离线单文件不需要）
html = re.sub(r'\n\s*<link rel="manifest"[^>]*>', "", html)
html = re.sub(r'\n\s*<link rel="apple-touch-icon"[^>]*>', "", html)


# 2) 内联 CSS
def css_repl(m):
    css = read(m.group(1))
    return "<style>\n" + css.replace("</style", "<\\/style") + "\n</style>"


html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css_repl, html)


# 3) 内联 JS（data.js 在 app.js 之前）
def js_repl(m):
    js = read(m.group(1))
    js = js.replace("</script", "<\\/script")
    if m.group(1).endswith("assets/app.js"):
        vendor = read("assets/vendor/JSCPP.es5.min.js")
        assert "</script" not in vendor.lower(), "JSCPP 源码含 </script，无法直接内联"
        return ('<script data-vendor="jscpp">\n' + vendor + '\n</script>\n'
                '<script>\nwindow.__OFFLINE_SINGLE__=true;\n' + js + '\n</script>')
    return "<script>\n" + js + "\n</script>"


html = re.sub(r'<script src="([^"]+)"></script>', js_repl, html)

assert 'src="assets/' not in html and 'href="assets/' not in html, "仍有外链 assets"
for p in (OUT_WEB, OUT_ROOT):
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)

with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("C语言速刷_手机离线版.html", html)

print(f"offline.html {os.path.getsize(OUT_WEB) / 1024:.1f} KB")
print(f"root html    {os.path.getsize(OUT_ROOT) / 1024:.1f} KB")
print(f"zip          {os.path.getsize(OUT_ZIP) / 1024:.1f} KB")
