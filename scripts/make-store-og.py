#!/usr/bin/env python3
"""BIZAITO 스토어·파트너·상품 공유 카드(1200×630) 생성.

카카오톡 미리보기에서 작게 보여도 읽히도록 **큰 한글 후크 한 줄**과
**상품 전용 아이콘 일러스트**를 크게 배치한다. 글자는 전부 코드로 그린다
(AI 이미지 생성의 한글 깨짐을 피한다).

출력
  public/brand/og-store.png            스토어 허브
  public/brand/og-store-partner.png    파트너 포털
  public/brand/og/store-<slug>.png     상품 상세(진열 중인 상품만)

사용: python3 scripts/make-store-og.py
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = "/workspace/BIZAITO"
FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"
MARK = os.path.join(ROOT, "public/brand/bizaito-mark-512.png")
OUT = os.path.join(ROOT, "public/brand")
W, H = 1200, 630

NAVY = "#0F172A"
SLATE = "#1E293B"
ORANGE = "#FF6F0F"
ORANGE_DEEP = "#C2410C"
MUTED = "#64748B"
SOFT = "#F1F5F9"


def font(size):
    return ImageFont.truetype(FONT, size)


def rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vgradient(top, bottom):
    img = Image.new("RGB", (W, H), rgb(top))
    d = ImageDraw.Draw(img)
    c1, c2 = rgb(top), rgb(bottom)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lerp(c1, c2, y / (H - 1)))
    return img


def glow(img, center, radius, color, strength=90):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse(
        [center[0] - radius, center[1] - radius, center[0] + radius, center[1] + radius],
        fill=rgb(color) + (strength,),
    )
    layer = layer.filter(ImageFilter.GaussianBlur(radius * 0.6))
    img.paste(layer, (0, 0), layer)


def soft_grid(img, color, step=48, alpha=14):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x in range(0, W, step):
        d.line([(x, 0), (x, H)], fill=rgb(color) + (alpha,), width=1)
    for y in range(0, H, step):
        d.line([(0, y), (W, y)], fill=rgb(color) + (alpha,), width=1)
    img.paste(layer, (0, 0), layer)


def text(img, xy, value, size, color, bold=2, anchor="la"):
    d = ImageDraw.Draw(img)
    fill = rgb(color) if isinstance(color, str) else color
    d.text(xy, value, font=font(size), fill=fill, stroke_width=bold, stroke_fill=fill, anchor=anchor)


def pill(img, xy, label, size, bg, fg, border=None, pad_x=24, pad_y=12, bold=1, radius=None):
    f = font(size)
    bbox = f.getbbox(label, stroke_width=bold)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    w, h = tw + pad_x * 2, th + pad_y * 2
    radius = radius if radius is not None else h // 2
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle(
        [xy[0], xy[1], xy[0] + w, xy[1] + h],
        radius=radius,
        fill=rgb(bg) + (255,),
        outline=rgb(border) + (255,) if border else None,
        width=2,
    )
    img.paste(layer, (0, 0), layer)
    d2 = ImageDraw.Draw(img)
    d2.text((xy[0] + pad_x, xy[1] + pad_y - bbox[1]), label, font=f,
            fill=rgb(fg), stroke_width=bold, stroke_fill=rgb(fg))
    return w, h


def brand(img, dark=False):
    mark = Image.open(MARK).convert("RGBA").resize((58, 58), Image.LANCZOS)
    img.paste(mark, (72, 52), mark)
    text(img, (146, 58), "BIZAITO", 26, "#FFFFFF" if dark else NAVY, bold=2)
    text(img, (146, 92), "비자이토 디지털 스토어", 17, "#93A6C4" if dark else MUTED, bold=0)


def footer(img, label, dark=False):
    text(img, (72, 566), label, 20, "#93A6C4" if dark else "#94A3B8", bold=0)


def wrap(draw_font, value, max_width):
    """한글 문장을 폭에 맞춰 줄바꿈한다(공백 기준)."""
    words = value.split(" ")
    lines, current = [], ""
    for word in words:
        trial = f"{current} {word}".strip()
        if draw_font.getbbox(trial)[2] <= max_width or not current:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


# ---------------------------------------------------------------- 아이콘
def icon_tile(img, xy, size, kind, accent=ORANGE, bg=NAVY):
    """상품별 전용 아이콘 타일. 흰 선화라 작게 봐도 형태가 남는다."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x, y = xy
    d.rounded_rectangle([x, y, x + size, y + size], radius=int(size * 0.24), fill=rgb(bg) + (255,))
    # 안쪽 오렌지 원
    pad = size * 0.16
    d.rounded_rectangle(
        [x + pad, y + pad, x + size - pad, y + size - pad],
        radius=int(size * 0.16),
        fill=rgb(accent) + (255,),
    )
    img.paste(layer, (0, 0), layer)

    d = ImageDraw.Draw(img)
    cx, cy = x + size / 2, y + size / 2
    unit = size * 0.30
    wline = max(6, int(size * 0.035))
    white = (255, 255, 255, 255)

    if kind == "doc":
        w, h = unit * 1.05, unit * 1.45
        d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=10, fill=None,
                            outline=white, width=wline)
        for i in range(3):
            yy = cy - h * 0.18 + i * h * 0.22
            d.line([(cx - w * 0.3, yy), (cx + w * 0.3, yy)], fill=white, width=wline)
    elif kind == "chat":
        w, h = unit * 1.6, unit * 1.15
        d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=22, fill=None,
                            outline=white, width=wline)
        d.polygon([(cx - w * 0.2, cy + h / 2), (cx - w * 0.02, cy + h / 2), (cx - w * 0.22, cy + h * 0.78)], fill=white)
        for i, off in enumerate((-0.22, 0, 0.22)):
            r = size * 0.035
            d.ellipse([cx + unit * off - r, cy - r, cx + unit * off + r, cy + r], fill=white)
    elif kind == "funnel":
        top_w, bot_w = unit * 1.5, unit * 0.5
        d.polygon(
            [(cx - top_w / 2, cy - unit * 0.75), (cx + top_w / 2, cy - unit * 0.75),
             (cx + bot_w / 2, cy + unit * 0.2), (cx - bot_w / 2, cy + unit * 0.2)],
            outline=white, width=wline,
        )
        d.rectangle([cx - unit * 0.14, cy + unit * 0.2, cx + unit * 0.14, cy + unit * 0.75], fill=white)
        for off in (-0.45, 0, 0.45):
            r = size * 0.028
            d.ellipse([cx + unit * off - r, cy - unit * 1.05 - r, cx + unit * off + r, cy - unit * 1.05 + r], fill=white)
    elif kind == "cap":
        d.polygon([(cx, cy - unit * 0.65), (cx + unit * 1.0, cy - unit * 0.2),
                   (cx, cy + unit * 0.25), (cx - unit * 1.0, cy - unit * 0.2)], fill=None, outline=white, width=wline)
        d.line([(cx - unit * 0.55, cy + unit * 0.05), (cx - unit * 0.55, cy + unit * 0.6)], fill=white, width=wline)
        d.arc([cx - unit * 0.55, cy + unit * 0.2, cx + unit * 0.55, cy + unit * 0.9], 0, 180, fill=white, width=wline)
    elif kind == "shop":
        d.line([(cx - unit * 0.95, cy - unit * 0.2), (cx + unit * 0.95, cy - unit * 0.2)], fill=white, width=wline)
        for i in range(4):
            x0 = cx - unit * 0.95 + i * (unit * 1.9 / 4)
            d.arc([x0, cy - unit * 0.55, x0 + unit * 1.9 / 4, cy + unit * 0.05], 180, 360, fill=white, width=wline)
        d.rectangle([cx - unit * 0.75, cy - unit * 0.15, cx + unit * 0.75, cy + unit * 0.8], outline=white, width=wline)
        d.rectangle([cx - unit * 0.18, cy + unit * 0.2, cx + unit * 0.18, cy + unit * 0.8], fill=white)
    elif kind == "code":
        text(img, (cx, cy - unit * 0.05), "</>", int(size * 0.34), "#FFFFFF", bold=1, anchor="mm")
    elif kind == "network":
        pts = [(cx, cy - unit * 0.75), (cx - unit * 0.8, cy + unit * 0.6), (cx + unit * 0.8, cy + unit * 0.6)]
        for a in pts:
            for b in pts:
                if a is not b:
                    d.line([a, b], fill=white, width=wline)
        for px, py in pts:
            r = size * 0.085
            d.ellipse([px - r, py - r, px + r, py + r], fill=rgb(bg) + (255,), outline=white, width=wline)
    else:
        r = unit * 0.7
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=white, width=wline)

    # 그림자
    return img


# ---------------------------------------------------------------- 카드
PRODUCT_CARDS = [
    # slug, 상단 라벨, 후크(줄 단위), 아이콘
    ("autodb-master", "전자책 · 39,000원", ["광고비는 매일 나가는데", "남는 건 전화번호 몇 개뿐"], "doc"),
    ("autodb-coach", "전자책 + 30분 진단 · 99,000원", ["세팅은 했는데", "어디서 새는지 모르겠다면"], "chat"),
    ("autodb-funnel", "퍼널 세팅 대행 · 600,000원", ["랜딩·폼·문자까지", "결제와 전달이 자동으로"], "funnel"),
    ("autodb-academy", "4주 창업반 · 1,900,000원", ["4주 동안 내 상품으로", "광고·DB·판매를 완성"], "cap"),
    ("prime-coding-lab-starter", "홈페이지 제작 · 770,000원", ["3~5일이면", "명함에 붙일 홈페이지"], "code"),
    ("prime-coding-lab-business", "영업용 홈페이지 · 1,320,000원", ["문의를 받고 쌓는", "영업용 홈페이지"], "shop"),
    ("prime-coding-lab-ai", "맞춤 플랫폼 · 2,970,000원", ["회원·예약·결제까지", "붙은 플랫폼"], "network"),
    ("franchise-network-mall", "그룹 분양 · 3,300,000원", ["본사 플랫폼을 열고", "사업자에게 나눠 주는 구조"], "network"),
]


def store_hub():
    img = vgradient("#FFFFFF", "#FFF7F0")
    soft_grid(img, ORANGE, alpha=12)
    glow(img, (1010, 90), 300, ORANGE, 46)
    brand(img)

    pill(img, (72, 150), "비자이토 스토어 · 무료는 체험, 유료는 결제 후 바로", 20, "#FFFFFF", ORANGE_DEEP, border="#FFD9BD")

    text(img, (72, 214), "광고는 켰는데", 74, NAVY, bold=2)
    text(img, (72, 300), "DB가 안 남는다면", 74, ORANGE, bold=2)

    f = font(24)
    lines = wrap(f, "랜딩·폼·문자·결제까지 자동으로 잇는 세팅과 AI 도구 — 필요한 것만 골라 사세요.", 640)
    y = 404
    for line in lines[:2]:
        text(img, (72, y), line, 24, "#475569", bold=0)
        y += 38

    pill(img, (72, 476), "전자책 39,000원부터 · 무료 도구 8종", 24, NAVY, "#FFFFFF", pad_x=28, pad_y=16, bold=1, radius=18)
    footer(img, "www.bizaito.com/store")

    icon_tile(img, (806, 196), 300, "funnel", accent=ORANGE, bg=NAVY)
    text(img, (806, 512), "8개 상품 · 1단계 제휴", 20, MUTED, bold=0)

    img.save(os.path.join(OUT, "og-store.png"), optimize=True)
    print("og-store.png")


def partner_card():
    img = vgradient("#0B1222", NAVY)
    soft_grid(img, "#7FB0FF", alpha=16)
    glow(img, (240, 20), 280, "#7FB0FF", 46)
    glow(img, (1060, 600), 260, ORANGE, 60)
    brand(img, dark=True)

    pill(img, (72, 150), "PARTNER PORTAL · 판매자·마케터", 20, "#1E293B", "#BFD4FF", border="#31456B")

    text(img, (72, 214), "링크 하나로,", 72, "#FFFFFF", bold=2)
    text(img, (72, 298), "판매의 20~50%", 72, "#FF9B4A", bold=2)
    text(img, (72, 396), "1단계 단일 보상 · 개인 3.3% 원천징수 · 월별 세무 요약", 23, "#C7D2E2", bold=0)
    pill(img, (72, 466), "내 링크 만들고 바로 시작하기", 25, ORANGE, "#FFFFFF", pad_x=30, pad_y=17, bold=1, radius=18)
    footer(img, "www.bizaito.com/store/partner", dark=True)

    icon_tile(img, (816, 200), 290, "network", accent=ORANGE, bg="#1E293B")

    img.save(os.path.join(OUT, "og-store-partner.png"), optimize=True)
    print("og-store-partner.png")


def product_card(slug, label, hook_lines, kind):
    img = vgradient("#FFFFFF", "#FFF8F2")
    soft_grid(img, ORANGE, alpha=10)
    glow(img, (1040, 70), 260, ORANGE, 42)
    brand(img)

    pill(img, (72, 148), label, 19, "#FFFFFF", ORANGE_DEEP, border="#FFD9BD")

    sizes = [64, 60] if max(len(line) for line in hook_lines) > 12 else [70, 66]
    y = 214
    for index, line in enumerate(hook_lines[:2]):
        size = sizes[min(index, 1)]
        text(img, (72, y), line, size, NAVY if index == 0 else SLATE, bold=2)
        y += size + 14

    text(img, (72, 470), "비자이토(BIZAITO) · 결제 후 바로 안내", 21, MUTED, bold=0)
    footer(img, f"www.bizaito.com/store/{slug}")

    icon_tile(img, (810, 200), 296, kind, accent=ORANGE, bg=NAVY)

    path = os.path.join(OUT, "og", f"store-{slug}.png")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)
    print(f"og/store-{slug}.png")


if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "og"), exist_ok=True)
    store_hub()
    partner_card()
    for card in PRODUCT_CARDS:
        product_card(*card)
