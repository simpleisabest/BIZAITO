#!/usr/bin/env python3
"""BIZAITO 브리지 페이지 OG 이미지(1200×630) 생성.

- cloudtem-bridge-og.png : 딥 블랙 + 네온 라임(클라우드템 실제 화면 톤)
- daangn-bridge-og.png   : 크림 + 당근 오렌지(당근 모임 톤)

텍스트는 전부 코드로 그린다(AI 이미지 생성의 한글 깨짐을 피하려고).
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = "/workspace/BIZAITO"
FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"
WHALE = os.path.join(ROOT, "public/brand/bizaito-mark-512.png")
W, H = 1200, 630


def font(size):
    return ImageFont.truetype(FONT, size)


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient_bg(top, bottom):
    img = Image.new("RGB", (W, H), hex_rgb(top))
    d = ImageDraw.Draw(img)
    c1, c2 = hex_rgb(top), hex_rgb(bottom)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lerp(c1, c2, y / (H - 1)))
    return img


def grid(img, color, step=44, alpha=255):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x in range(0, W, step):
        d.line([(x, 0), (x, H)], fill=color + (alpha,), width=1)
    for y in range(0, H, step):
        d.line([(0, y), (W, y)], fill=color + (alpha,), width=1)
    # 위쪽이 진하고 아래로 옅어지게
    mask = Image.new("L", img.size, 0)
    md = ImageDraw.Draw(mask)
    for y in range(H):
        md.line([(0, y), (W, y)], fill=max(0, int(255 * (1 - y / H) ** 0.8)))
    layer.putalpha(Image.composite(layer.getchannel("A"), Image.new("L", img.size, 0), mask))
    img.paste(layer, (0, 0), layer)


def glow(img, center, radius, color, strength=110):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse(
        [center[0] - radius, center[1] - radius, center[0] + radius, center[1] + radius],
        fill=color + (strength,),
    )
    layer = layer.filter(ImageFilter.GaussianBlur(radius * 0.55))
    img.paste(layer, (0, 0), layer)


def text(img, xy, value, size, color, bold=0, anchor="la"):
    d = ImageDraw.Draw(img)
    d.text(xy, value, font=font(size), fill=hex_rgb(color) if isinstance(color, str) else color,
           stroke_width=bold, stroke_fill=hex_rgb(color) if isinstance(color, str) else color, anchor=anchor)
    return d.textbbox(xy, value, font=font(size), anchor=anchor, stroke_width=bold)


def gradient_text(img, xy, value, size, colors, bold=0):
    """가로 그라데이션 글자. 색이 여러 개면 균등 배분해 섞는다."""
    f = font(size)
    bbox = f.getbbox(value, stroke_width=bold)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad = 24
    mask = Image.new("L", (tw + pad * 2, th + pad * 2), 0)
    md = ImageDraw.Draw(mask)
    md.text((pad - bbox[0], pad - bbox[1]), value, font=f, fill=255, stroke_width=bold, stroke_fill=255)
    grad = Image.new("RGB", mask.size)
    gd = ImageDraw.Draw(grad)
    cols = [hex_rgb(c) for c in colors]
    for x in range(mask.size[0]):
        t = x / max(1, mask.size[0] - 1) * (len(cols) - 1)
        i = min(len(cols) - 2, int(t))
        gd.line([(x, 0), (x, mask.size[1])], fill=lerp(cols[i], cols[i + 1], t - i))
    img.paste(grad, (int(xy[0]) - pad, int(xy[1]) - pad), mask)
    return tw


def pill(img, xy, label, size, bg, fg, border=None, pad_x=26, pad_y=14, bold=1, radius=None):
    f = font(size)
    bbox = f.getbbox(label, stroke_width=bold)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    w, h = tw + pad_x * 2, th + pad_y * 2
    radius = radius if radius is not None else h // 2
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([xy[0], xy[1], xy[0] + w, xy[1] + h], radius=radius,
                        fill=hex_rgb(bg) + (255,), outline=hex_rgb(border) + (255,) if border else None, width=2)
    img.paste(layer, (0, 0), layer)
    d2 = ImageDraw.Draw(img)
    d2.text((xy[0] + pad_x, xy[1] + pad_y - bbox[1]), label, font=f,
            fill=hex_rgb(fg), stroke_width=bold, stroke_fill=hex_rgb(fg))
    return w, h


def whale_tile(img, xy, size, ring=None):
    mark = Image.open(WHALE).convert("RGBA").resize((size, size), Image.LANCZOS)
    if ring:
        layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        d.rounded_rectangle([xy[0] - 3, xy[1] - 3, xy[0] + size + 3, xy[1] + size + 3],
                            radius=int(size * 0.26), outline=hex_rgb(ring) + (200,), width=2)
        img.paste(layer, (0, 0), layer)
    img.paste(mark, xy, mark)


# ---------------------------------------------------------------- cloudtem
def cloudtem():
    img = gradient_bg("#08090F", "#0D1017")
    grid(img, (255, 255, 255), step=44, alpha=13)
    glow(img, (250, 10), 250, hex_rgb("#D9FF3F"), 52)
    glow(img, (1080, 620), 280, hex_rgb("#8B5CF6"), 78)

    whale_tile(img, (72, 58), 62, ring="#D9FF3F")
    text(img, (150, 72), "BIZAITO", 24, "#FFFFFF", bold=1)
    text(img, (150, 100), "CLOUDTEM 추천 링크", 17, "#8C94A3")

    pill(img, (72, 158), "AI SHOPPING AUTOMATION · 지금 이동", 19, "#141821", "#D9FF3F", border="#2A3040", pad_x=44, pad_y=13)
    # 네온 라임 점
    d = ImageDraw.Draw(img)
    d.ellipse([94, 179, 104, 189], fill=hex_rgb("#D9FF3F"))

    text(img, (72, 240), "쇼핑몰 일은 AI 직원에게 맡기고,", 49, "#FFFFFF", bold=1)
    gradient_text(img, (72, 312), "사장님은 하루 10분 감독만 하세요", 49, ["#D9FF3F", "#7DD3FC", "#8B5CF6"], bold=1)

    text(img, (74, 402), "소싱 · 상세페이지 · 중국어 번역 · 쇼츠 마케팅까지 24시간 자동", 24, "#A6AEBD")

    pill(img, (72, 462), "지금 바로 AI 직원 만나기 →", 30, "#D9FF3F", "#0B0C10", pad_x=34, pad_y=22, bold=1, radius=20)
    text(img, (74, 566), "www.bizaito.com/cloudtem", 20, "#6E7686")

    os.makedirs(os.path.join(ROOT, "public/brand"), exist_ok=True)
    img.save(os.path.join(ROOT, "public/brand/cloudtem-bridge-og.png"), optimize=True)
    print("cloudtem-bridge-og.png saved")


def daangn():
    img = gradient_bg("#FFF8F3", "#FFEFE3")
    grid(img, (255, 111, 15), step=44, alpha=16)
    glow(img, (170, 10), 250, hex_rgb("#FF6F0F"), 42)

    whale_tile(img, (72, 58), 62, ring="#FF6F0F")
    text(img, (150, 72), "BIZAITO", 24, "#1F1A17", bold=1)
    text(img, (150, 100), "당근 모임 초대 링크", 17, "#8A7C73")

    pill(img, (72, 158), "AI 커뮤니티 · 초대 링크", 19, "#FFFFFF", "#B24A05", border="#FFD3B5", pad_x=44, pad_y=13)
    d = ImageDraw.Draw(img)
    d.ellipse([94, 179, 104, 189], fill=hex_rgb("#FF6F0F"))

    text(img, (72, 236), "AI·ChatGPT·Codex·Claude", 47, "#1F1A17", bold=1)
    text(img, (72, 300), "모임장 ‘마도남’과 함께하는", 47, "#1F1A17", bold=1)
    gradient_text(img, (72, 364), "실전 AI 커뮤니티", 47, ["#FF6F0F", "#FF9B4A"], bold=1)

    text(img, (74, 444), "실전 프롬프트 · 사업 적용 사례 · 동네 이웃과 묻고 답하기", 23, "#5C534D")

    pill(img, (72, 486), "지금 바로 당근 모임 참여하기 →", 30, "#FF6F0F", "#FFFFFF", pad_x=34, pad_y=22, bold=1, radius=20)
    text(img, (74, 576), "www.bizaito.com/daangn", 20, "#9A8C82")

    img.save(os.path.join(ROOT, "public/brand/daangn-bridge-og.png"), optimize=True)
    print("daangn-bridge-og.png saved")


if __name__ == "__main__":
    cloudtem()
    daangn()
