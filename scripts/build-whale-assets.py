#!/usr/bin/env python3
"""BIZAITO 고래 브랜드 자산 생성.

원본: 대표님이 보내주신 고래 아이콘 JPG (딥네이비 라운드 사각 + 하얀 고래)
- 라운드 사각 바깥의 흰 여백만 알파 0 으로 지운다. 고래 몸통의 흰색은 그대로 둔다.
- 눈 감은 프레임도 만든다(고래 눈 위치에 맞춰 눈꺼풀 호).

사용: python3 scripts/build-whale-assets.py <원본.jpg>
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
    "/workspace/attachments/2026-12-06/1000149961-34d26543d0a04cd9ab0f01b250d3328b.jpg"
)

# 원본(1254x1254)에서 측정: 타일 테두리와 고래 눈 위치
TILE = (10, 10, 1243, 1243)
EYE = (413.0, 661.0, 63.0)  # cx, cy, outer radius
NAVY = (13, 28, 84)         # 타일 바탕색(원본에서 샘플)


def load_tile() -> Image.Image:
    rgb = Image.open(SRC).convert("RGB")
    a = np.asarray(rgb).astype(int)
    nonwhite = (a.max(axis=2) < 240) | (a.min(axis=2) < 240)

    h, w = nonwhite.shape
    mask = np.zeros((h, w), dtype=np.uint8)
    for y in range(h):
        xs = np.where(nonwhite[y])[0]
        if len(xs) == 0:
            continue
        mask[y, xs.min() : xs.max() + 1] = 255

    alpha = Image.fromarray(mask, "L").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def make_blink(open_img: Image.Image) -> Image.Image:
    blink = open_img.copy()
    layer = Image.new("RGBA", blink.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = EYE
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=NAVY + (255,))
    blink = Image.alpha_composite(blink, layer)

    lid = Image.new("RGBA", blink.size, (0, 0, 0, 0))
    d2 = ImageDraw.Draw(lid)
    d2.arc((cx - 34, cy - 26, cx + 34, cy + 30), start=200, end=340, fill=(255, 255, 255, 255), width=13)
    return Image.alpha_composite(blink, lid)


def save(img: Image.Image, rel: str, size: int) -> None:
    out = PUBLIC / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    img.resize((size, size), Image.LANCZOS).save(out, "PNG", optimize=True)
    print(f"wrote {out.relative_to(ROOT)} ({size}px)")


def save_ico(img: Image.Image, rel: str, sizes=(16, 24, 32, 48, 64)) -> None:
    out = PUBLIC / rel
    frames = [img.resize((s, s), Image.LANCZOS) for s in sizes]
    frames[-1].save(out, "ICO", sizes=[(s, s) for s in sizes])
    print(f"wrote {out.relative_to(ROOT)} (ico)")


def main() -> None:
    open_img = load_tile()
    blink_img = make_blink(open_img)

    # 헤더 로고 + 동적 파비콘 프레임
    for size in (256, 72):
        save(open_img, f"brand/bizaito-open-{size}.png", size)
        save(blink_img, f"brand/bizaito-blink-{size}.png", size)

    # 파비콘·PWA·OG
    save(open_img, "brand/bizaito-mark-512.png", 512)
    save(open_img, "brand/bizaito-mark-256.png", 256)
    save(open_img, "brand/bizaito-mark-192.png", 192)
    save(open_img, "brand/bizaito-mark-180.png", 180)
    save(open_img, "brand/bizaito-mark-32.png", 32)
    save(open_img, "brand/bizaito-mark-16.png", 16)
    save(open_img, "icons/bizaito-pwa-512.png", 512)
    save(open_img, "icons/bizaito-pwa-192.png", 192)
    save_ico(open_img, "favicon.ico")

    # 패밀리 카드 원본(다른 저장소로 복사)
    save(open_img, "family-icons/bizaito.png", 256)

    # 미리보기
    prev = Image.new("RGB", (900, 300), (255, 255, 255))
    for i, img in enumerate((open_img, blink_img)):
        t = img.resize((256, 256), Image.LANCZOS)
        prev.paste(t, (30 + i * 290, 20), t)
    prev.save("/workspace/brandwork/whale-preview.png")
    print("done")


if __name__ == "__main__":
    main()
