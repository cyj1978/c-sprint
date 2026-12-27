# -*- coding: utf-8 -*-
"""生成 PWA 图标：assets/icon-192.png、icon-512.png、icon-maskable-512.png、apple-touch-icon.png。"""
import os
from PIL import Image, ImageDraw, ImageFont

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(WEB, "assets")
os.makedirs(OUT, exist_ok=True)

BG = (13, 59, 54, 255)
BG2 = (10, 46, 42, 255)
GOLD = (244, 197, 106, 255)
MINT = (127, 224, 195, 255)
CREAM = (247, 246, 237, 255)


def font(size, bold=True):
    candidates = [
        r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def rounded_bg(size, radius_ratio=0.22):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * radius_ratio)
    # 纵向渐变
    for y in range(size):
        t = y / max(1, size - 1)
        col = tuple(int(BG[i] * (1 - t) + BG2[i] * t) for i in range(3)) + (255,)
        d.line([(0, y), (size, y)], fill=col)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)
    img.putalpha(mask)
    # 装饰网格点
    dot = ImageDraw.Draw(img)
    step = max(1, size // 12)
    for yy in range(size // 2, size, step):
        for xx in range(size // 2, size, step):
            dot.ellipse([xx, yy, xx + max(1, size // 150), yy + max(1, size // 150)], fill=(127, 224, 195, 38))
    return img


def draw_icon(size, maskable=False):
    if maskable:
        img = Image.new("RGBA", (size, size), BG)
        scale = 0.68
        inner = int(size * scale)
        canvas = rounded_bg(inner, 0.18)
        # 去掉圆角外透明，填满底色
        flat = Image.new("RGBA", (inner, inner), BG)
        flat.alpha_composite(canvas)
        off = (size - inner) // 2
        img.alpha_composite(flat, (off, off))
        d = ImageDraw.Draw(img)
        base = off
        inner_sz = inner
    else:
        img = rounded_bg(size)
        d = ImageDraw.Draw(img)
        base = 0
        inner_sz = size

    def X(p):
        return base + int(p * inner_sz)

    f = font(int(inner_sz * 0.56))
    # C
    cx, cy = X(0.16), X(0.13)
    d.text((cx, cy), "C", font=f, fill=GOLD)
    # 下划线光标
    x1, y1 = X(0.56), X(0.68)
    x2, y2 = X(0.82), X(0.735)
    d.rounded_rectangle([x1, y1, x2, y2], radius=int(inner_sz * 0.022), fill=MINT)
    # 顶部小三点（终端窗口感）
    for i, col in enumerate([(244, 197, 106, 220), (127, 224, 195, 220), (247, 246, 237, 150)]):
        cx0 = X(0.14 + i * 0.055)
        cy0 = X(0.12)
        rr = max(2, int(inner_sz * 0.014))
        d.ellipse([cx0, cy0, cx0 + rr * 2, cy0 + rr * 2], fill=col)
    return img


img512 = draw_icon(512, False).convert("RGB")
img512.save(os.path.join(OUT, "icon-512.png"), optimize=True)
img192 = img512.resize((192, 192), Image.LANCZOS)
img192.save(os.path.join(OUT, "icon-192.png"), optimize=True)
img180 = img512.resize((180, 180), Image.LANCZOS)
img180.save(os.path.join(OUT, "apple-touch-icon.png"), optimize=True)
mask = draw_icon(512, True).convert("RGB")
mask.save(os.path.join(OUT, "icon-maskable-512.png"), optimize=True)
print("icons ok")
