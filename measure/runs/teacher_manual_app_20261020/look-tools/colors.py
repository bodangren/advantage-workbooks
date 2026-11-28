"""Text fill colours, gradients, filters, masks and raster images per page (pdftocairo -svg).

Prints numbers only. Run inside heavy-run.sh.
"""
import json
import os
import re
import subprocess
from collections import Counter

DIR = "/home/daniebo/Desktop/print-ready/teacher-manual/"
FILES = {
    "live": ("Primary-Advantage-Origins-3.1-Teachers-Manual-TH.pdf", list(range(1, 183))),
    "after": ("Primary-Advantage-Origins-3.1-Teachers-Manual-TH-after-deploy.pdf", [4, 5, 6, 7, 8, 12, 13]),
}
OUT = "/home/daniebo/.cache/tm-look/svg/"
GLYPH = re.compile(r'<g fill="rgb\(([\d.]+)%, ([\d.]+)%, ([\d.]+)%\)" fill-opacity="([\d.]+)">\s*<use xlink:href="#glyph')


def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def rel_lum(r, g, b):
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def main():
    os.makedirs(OUT, exist_ok=True)
    report = {}
    for key, (name, pages) in FILES.items():
        total = Counter()
        pages_with = {}
        feats = Counter()
        feat_pages = {}
        for p in pages:
            svg = OUT + "%s-p%03d.svg" % (key, p)
            subprocess.run(["pdftocairo", "-svg", "-f", str(p), "-l", str(p), DIR + name, svg], check=True)
            txt = open(svg, encoding="utf-8").read()
            c = Counter()
            for m in GLYPH.finditer(txt):
                r, g, b, op = m.groups()
                rgb = tuple(round(float(x) * 2.55) for x in (r, g, b))
                c[(rgb, op)] += 1
            for k, v in c.items():
                total[k] += v
                pages_with.setdefault(k, []).append(p)
            for feat, rx in (("gradient", r"<(linear|radial)Gradient"), ("filter", r"<filter"), ("mask", r"<mask"),
                             ("clipPath", r"<clipPath"), ("image", r"<image"), ("opacity_lt1", r'(?:fill|stroke)-opacity="0\.[0-9]+"'),
                             ("opacity_attr", r' opacity="0\.[0-9]+"')):
                n = len(re.findall(rx, txt))
                if n:
                    feats[feat] += n
                    feat_pages.setdefault(feat, []).append(p)
            os.remove(svg)
        rows = []
        for (rgb, op), n in sorted(total.items(), key=lambda kv: -kv[1]):
            lum = rel_lum(*rgb)
            contrast_white = round(1.05 / (lum + 0.05), 2)
            rows.append({"rgb": list(rgb), "opacity": op, "glyphs": n, "contrast_vs_white": contrast_white,
                         "pages_n": len(pages_with[(rgb, op)]), "pages_first": pages_with[(rgb, op)][:12]})
        report[key] = {"glyph_colours": rows, "features": dict(feats),
                       "feature_pages_first": {k: v[:15] for k, v in feat_pages.items()},
                       "feature_pages_n": {k: len(v) for k, v in feat_pages.items()}}
    print(json.dumps(report, indent=1))


main()
