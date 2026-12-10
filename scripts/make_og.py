#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Proclaim 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 247)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (204, 212, 226)
NAVY = (38, 54, 94)
NAVY2 = (53, 73, 111)
RUST = (138, 59, 42)
CREAM = (223, 230, 244)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Proclaim">\n'
    '<rect width="64" height="64" rx="13" fill="#26365e"/>\n'
    '<rect x="18" y="13" width="28" height="38" rx="3" fill="#dfe6f4"/>\n'
    '<path d="M23 22h18M23 29h18M23 36h11" stroke="#26365e" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<path d="M23 44h9" stroke="#8a3b2a" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<circle cx="41" cy="43" r="6.5" fill="none" stroke="#8a3b2a" stroke-width="2.6"/>\n'
    '<path d="M45.6 47.6L50 52" stroke="#8a3b2a" stroke-width="2.6" stroke-linecap="round"/>\n'
    '</svg>\n'
)


def doc_mark(d, s, cx, cy, paper, ink, accent):
    """공표 문서 — 페이지, 줄, 찾지 못한 줄(붉은 선), 돋보기."""
    d.rounded_rectangle([cx - 14 * s, cy - 19 * s, cx + 14 * s, cy + 19 * s], radius=max(1, int(3 * s)), fill=paper)
    for i, w in enumerate((18, 18, 11)):
        y = cy - 11 * s + i * 7 * s
        d.rectangle([cx - 9 * s, y, cx - 9 * s + w * s, y + 2.4 * s], fill=ink)
    d.rectangle([cx - 9 * s, cy + 7 * s, cx - 4 * s, cy + 9.4 * s], fill=accent)
    d.ellipse([cx + 2 * s, cy + 2 * s, cx + 14 * s, cy + 14 * s], outline=accent, width=max(1, int(2 * s)))
    d.line([cx + 13 * s, cy + 13 * s, cx + 18 * s, cy + 18 * s], fill=accent, width=max(1, int(2 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        doc_mark(d, s * 0.95, 31 * s, 31 * s, CREAM, NAVY, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(229, 233, 241), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(229, 233, 241), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    doc_mark(d, 1.25, 91, 84, CREAM, NAVY, RUST)
    d.text((136, 50), "Proclaim", font=serif_b(38), fill=INK)
    d.text((138, 106), "사전정보공표 · prior disclosure", font=sans(17), fill=MUT)

    d.text((64, 186), "공표했는데,", font=serif_b(50), fill=INK)
    d.text((64, 254), "찾을 수 있나", font=serif_b(50), fill=INK)
    d.text((64, 356), "주기·갱신·담당·내용·매체·경로·검색어·비공개 근거.", font=sans(20), fill=INK2)
    d.text((64, 390), "여덟 신호로 사전공표 대장을 판정합니다.", font=sans(20), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛시 기록원 2026년 대장", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 227, 220), outline=RUST, width=2)
    d.text((800, 198), "B", font=serif_b(40), fill=RUST)
    d.text((866, 190), "79.5", font=serif_b(50), fill=NAVY)
    d.text((990, 218), "/ 100", font=mono(21), fill=FAINT)

    d.text((770, 288), "갱신 상태 — 주기 안 10 · 지남 2", font=sans_b(13), fill=MUT)
    total = 344
    x = 770
    for w, c in [(int(total * 0.833), NAVY), (int(total * 0.167), RUST)]:
        d.rectangle([x, 310, x + w - 2, 324], fill=c)
        x += w
    for i, (lab, c) in enumerate([("주기 안", NAVY), ("주기 지남", RUST)]):
        xx = 770 + i * 120
        d.rectangle([xx, 338, xx + 10, 348], fill=c)
        d.text((xx + 16, 336), lab, font=sans(13), fill=MUT)

    d.text((770, 380), "다음 공표 지남 2 · 경로 없음 2", font=sans_b(16), fill=RUST)
    d.text((770, 406), "갱신 이력 3 · 제한 근거 없음 1", font=sans(14), fill=MUT)
    d.text((770, 432), "항목 12개 · 지적 23건", font=sans(15), fill=MUT)
    d.text((770, 470), "전송 0 · 서버 0 · KO/EN", font=sans(14), fill=FAINT)

    d.text((64, 540), "changgi.github.io/proclaim · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
