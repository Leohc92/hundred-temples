#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
百寺行记 · 封面图生成器
生成与站点示例封面同风格的 SVG 插画：渐变天空 + 远山 + 剪影 + 题字。

用法示例：
  python3 tools/make_cover.py --title 佛光寺 --subtitle "山西 · 五台山" \
      --palette snow --shape gate --out media/2026-08-20-foguang-si/cover.svg

  python3 tools/make_cover.py --list      # 查看全部配色与剪影
"""
import argparse
import os
import sys
from xml.sax.saxutils import escape

W, H = 1200, 800  # 与首页卡片 3:2 比例一致

# ── 配色方案：想调色或新增，改这里即可 ──────────────────────
PALETTES = {
    "mist":     dict(label="青雾（山林 · 绿灰）",   sky=("#5c7268", "#2f3d37"),
                     far="#223029", near="#1b2620", silhouette="#141d18",
                     ink="#f3eedd", moon="#f3eedd"),
    "dusk":     dict(label="落日（暖金 · 昏黄）",   sky=("#b0713e", "#5e3117"),
                     far="#3a1d0d", near="#2a1509", silhouette="#1d0f06",
                     ink="#f8e9c8", moon="#f6d9a0"),
    "twilight": dict(label="蓝夜（夜空 · 金色剪影）", sky=("#2d3a57", "#161f36"),
                     far="#0e1526", near="#0a101e", silhouette="#d8b04a",
                     ink="#f2ecd9", moon="#f2ecd9"),
    "clay":     dict(label="朱墙（庙墙红）",        sky=("#9c4a38", "#5f2a1e"),
                     far="#4a1f16", near="#38160f", silhouette="#240d08",
                     ink="#f6e8d8", moon="#f6d9b0"),
    "snow":     dict(label="素雪（冷白 · 浅色系）",  sky=("#d9dee2", "#b9c3cb"),
                     far="#ffffff", near="#aebbc4", silhouette="#37474f",
                     ink="#33404e", moon="#ffffff"),
    "ink":      dict(label="水墨（宣纸 · 浅色系）",  sky=("#f2eee3", "#dcd6c4"),
                     far="#c9c2ac", near="#b3ab92", silhouette="#2a2620",
                     ink="#2a2620", moon="#ffffff"),
}

# ── 剪影：想新增建筑样式，照抄一个函数加进 SHAPES 即可 ────────
SHAPES = {
    "pagoda":    "石塔（汉传佛塔）",
    "prang":     "泰式尖塔",
    "pavilion":  "三层楼阁（金阁式，带水面倒影）",
    "gate":      "山门（牌坊 / 鸟居式）",
    "kaminari":  "雷门（山门下挂大灯笼，浅草寺式）",
    "none":      "不要建筑，纯山水",
}


def shape_pagoda(c):
    return f'''<g fill="{c}">
    <rect x="570" y="430" width="60" height="180" rx="2"/>
    <path d="M540 445 L600 380 L660 445 Z"/>
    <path d="M560 505 h80 v8 h-80 Z"/>
    <path d="M560 545 h80 v8 h-80 Z"/>
    <rect x="596" y="358" width="8" height="24"/>
  </g>'''


def shape_prang(c):
    return f'''<g fill="{c}">
    <path d="M600 250 L622 330 L640 470 H560 L578 330 Z"/>
    <rect x="594" y="222" width="12" height="30"/>
    <path d="M540 470 h120 l14 60 h-148 Z"/>
    <path d="M520 530 h160 l10 46 h-180 Z"/>
  </g>'''


def shape_pavilion(c):
    return f'''<g>
    <path d="M560 500 L600 452 L640 500 Z" fill="{c}"/>
    <path d="M540 452 L600 396 L660 452 Z" fill="{c}"/>
    <path d="M552 396 L600 348 L648 396 Z" fill="{c}"/>
    <rect x="576" y="348" width="48" height="104" fill="{c}"/>
    <rect x="596" y="322" width="8" height="28" fill="{c}"/>
    <rect x="572" y="500" width="56" height="10" fill="{c}"/>
  </g>
  <g opacity=".3" fill="{c}">
    <path d="M576 520 h48 l6 90 h-60 Z"/>
    <path d="M560 610 q40 8 80 0" stroke="{c}" stroke-width="3" fill="none"/>
    <path d="M548 640 q52 10 104 0" stroke="{c}" stroke-width="3" fill="none" opacity=".7"/>
  </g>'''


def shape_gate(c):
    return f'''<g fill="{c}">
    <rect x="500" y="360" width="22" height="260"/>
    <rect x="678" y="360" width="22" height="260"/>
    <path d="M440 380 h360 l16 22 h-392 Z"/>
    <path d="M470 330 h300 l14 20 h-328 Z"/>
    <rect x="590" y="300" width="20" height="34"/>
  </g>'''


def shape_kaminari(c):
    return f'''<g fill="{c}">
    <rect x="500" y="360" width="22" height="260"/>
    <rect x="678" y="360" width="22" height="260"/>
    <path d="M440 380 h360 l16 22 h-392 Z"/>
    <path d="M470 330 h300 l14 20 h-328 Z"/>
    <rect x="590" y="300" width="20" height="34"/>
    <rect x="586" y="402" width="28" height="14" rx="3"/>
    <ellipse cx="600" cy="478" rx="75" ry="66"/>
    <rect x="586" y="540" width="28" height="14" rx="3"/>
    <rect x="597" y="554" width="6" height="18"/>
  </g>'''


def render(title, subtitle, palette, shape, note):
    p = PALETTES[palette]
    top, bottom = p["sky"]
    c = p["silhouette"]

    if shape == "pavilion":
        sil = shape_pavilion(c)
    elif shape == "none":
        sil = ""
    else:
        sil = {"pagoda": shape_pagoda, "prang": shape_prang,
               "gate": shape_gate, "kaminari": shape_kaminari}[shape](c)

    subtitle_svg = ""
    if subtitle:
        subtitle_svg = (f'<text x="76" y="170" font-size="22" letter-spacing="8" '
                        f'fill="{p["ink"]}" opacity=".72">{escape(subtitle)}</text>')

    note_svg = ""
    if note:
        note_svg = (f'<text x="{W - 24}" y="{H - 22}" text-anchor="end" font-size="16" '
                    f'fill="{p["ink"]}" opacity=".4">{escape(note)}</text>')

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="插画：{escape(title)}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{top}"/>
      <stop offset="1" stop-color="{bottom}"/>
    </linearGradient>
  </defs>
  <rect width="{W}" height="{H}" fill="url(#sky)"/>
  <circle cx="930" cy="190" r="64" fill="{p["moon"]}" opacity=".85"/>
  <path d="M0 560 Q180 470 360 545 T720 540 T1080 555 T1200 540 V{H} H0 Z" fill="{p["far"]}" opacity=".55"/>
  <path d="M0 640 Q240 560 480 630 T960 625 T1200 640 V{H} H0 Z" fill="{p["near"]}" opacity=".8"/>
  {sil}
  <text x="72" y="128" font-family="'Songti SC','Noto Serif SC',serif" font-size="72" letter-spacing="20" fill="{p["ink"]}">{escape(title)}</text>
  {subtitle_svg}
  {note_svg}
</svg>
'''


def main():
    ap = argparse.ArgumentParser(description="生成百寺行记同风格 SVG 封面插画")
    ap.add_argument("--title", help="题字，如：佛光寺")
    ap.add_argument("--subtitle", default="", help="副题，如：山西 · 五台山")
    ap.add_argument("--palette", default="mist", choices=PALETTES, help="配色方案")
    ap.add_argument("--shape", default="pagoda", choices=SHAPES, help="建筑剪影")
    ap.add_argument("--note", default="", help="右下角小字（默认无）")
    ap.add_argument("--out", help="输出文件路径；不填则打印到屏幕")
    ap.add_argument("--list", action="store_true", help="列出全部配色与剪影")
    args = ap.parse_args()

    if args.list:
        print("配色 --palette：")
        for k, v in PALETTES.items():
            print(f"  {k:10s} {v['label']}")
        print("剪影 --shape：")
        for k, v in SHAPES.items():
            print(f"  {k:10s} {v}")
        return

    if not args.title:
        ap.error("需要 --title（题字）")

    svg = render(args.title, args.subtitle, args.palette, args.shape, args.note)
    if args.out:
        os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(svg)
        print(f"已生成：{args.out}")
    else:
        sys.stdout.write(svg)


if __name__ == "__main__":
    main()
