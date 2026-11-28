"""Render pages, contact sheets, margins and text-colour facts for the manual PDFs.

Usage: python3 -I render.py   (run inside heavy-run.sh). Outputs go to /home/daniebo/.cache/tm-look/.
Prints numbers only; no Thai text.
"""
import glob
import json
import os
import re
import subprocess
from collections import Counter

from PIL import Image, ImageChops, ImageDraw

DIR = "/home/daniebo/Desktop/print-ready/teacher-manual/"
FILES = {
    "live": "Primary-Advantage-Origins-3.1-Teachers-Manual-TH.pdf",
    "after": "Primary-Advantage-Origins-3.1-Teachers-Manual-TH-after-deploy.pdf",
}
OUT = "/home/daniebo/.cache/tm-look/"
AFTER_DIFF = [4, 5, 6, 7, 8, 12, 13]


def run(cmd):
    subprocess.run(cmd, check=True)


def pagefiles(prefix):
    return sorted(glob.glob(prefix + "-*.png"))


def sheets(key, files, cols=4, rows=3):
    per = cols * rows
    sheet_dir = OUT + "sheets/"
    os.makedirs(sheet_dir, exist_ok=True)
    out = []
    for s in range(0, len(files), per):
        chunk = files[s:s + per]
        ims = [Image.open(f).convert("RGB") for f in chunk]
        w, h = ims[0].size
        pad = 8
        sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad + 14) + pad), (90, 90, 90))
        d = ImageDraw.Draw(sheet)
        for i, im in enumerate(ims):
            x = pad + (i % cols) * (w + pad)
            y = pad + (i // cols) * (h + pad + 14)
            pageno = s + i + 1
            d.text((x, y), "p%d" % pageno, fill=(255, 255, 0))
            sheet.paste(im, (x, y + 12))
        name = "%s-p%03d-%03d.png" % (key, s + 1, s + len(chunk))
        sheet.save(sheet_dir + name)
        out.append(name)
    return out


def margins(files, dpi=100):
    """Ink bounding box per page: margin in mm of the nearest non-white pixel."""
    res = {}
    mm = 25.4 / dpi
    for f in files:
        n = int(re.search(r"-(\d+)\.png$", f).group(1))
        im = Image.open(f).convert("L")
        # ink = pixel darker than 245
        mask = im.point(lambda v: 255 if v < 245 else 0)
        bb = mask.getbbox()
        w, h = im.size
        if bb is None:
            res[n] = None
            continue
        res[n] = {"left": round(bb[0] * mm, 1), "top": round(bb[1] * mm, 1),
                  "right": round((w - bb[2]) * mm, 1), "bottom": round((h - bb[3]) * mm, 1)}
    return res


def text_colours(pdf, pages):
    """Count glyph uses per fill colour through pdftocairo -svg for each page."""
    os.makedirs(OUT + "svg/", exist_ok=True)
    per_page = {}
    total = Counter()
    for p in pages:
        svg = OUT + "svg/p%03d.svg" % p
        run(["pdftocairo", "-svg", "-f", str(p), "-l", str(p), pdf, svg])
        txt = open(svg, encoding="utf-8").read()
        c = Counter()
        # glyph groups: <g style="fill:rgb(a%,b%,c%);fill-opacity:1;"> <use xlink:href="#glyph...
        for m in re.finditer(r'<g style="fill:rgb\(([\d.]+)%,([\d.]+)%,([\d.]+)%\);fill-opacity:([\d.]+);[^"]*">\s*((?:<use [^>]*glyph[^>]*/>\s*)+)', txt):
            r, g, b, op, uses = m.groups()
            n = len(re.findall(r"<use ", uses))
            lum = round((0.299 * float(r) + 0.587 * float(g) + 0.114 * float(b)) * 2.55)
            c[(lum, op)] += n
        per_page[p] = {"%d@%s" % k: v for k, v in sorted(c.items())}
        total.update(c)
        os.remove(svg)
    return per_page, {"%d@%s" % k: v for k, v in sorted(total.items())}


def main():
    report = {}
    for key, name in FILES.items():
        pdf = DIR + name
        os.makedirs(OUT + key, exist_ok=True)
        # 50 dpi contact sheet source (all pages)
        run(["pdftoppm", "-r", "50", "-png", pdf, OUT + key + "/s50"])
        files50 = pagefiles(OUT + key + "/s50")
        report[key + "_sheets"] = sheets(key, files50)
        report[key + "_pages_rendered_50dpi"] = len(files50)
        # 100 dpi (all pages for live; diff pages for after)
        if key == "live":
            run(["pdftoppm", "-r", "100", "-png", pdf, OUT + key + "/p100"])
        else:
            for p in AFTER_DIFF:
                run(["pdftoppm", "-r", "100", "-f", str(p), "-l", str(p), "-png", pdf, OUT + key + "/p100"])
        f100 = pagefiles(OUT + key + "/p100")
        report[key + "_pages_rendered_100dpi"] = len(f100)
        m = margins(f100)
        report[key + "_margin_min_mm"] = {
            side: min((v[side], n) for n, v in m.items() if v) for side in ("left", "top", "right", "bottom")}
        report[key + "_margins_lt15_pages"] = {
            n: v for n, v in m.items() if v and min(v.values()) < 15}
        report[key + "_blank_pages"] = [n for n, v in m.items() if v is None]
        json.dump(m, open(OUT + key + "-margins.json", "w"))
    # text colours (live: all pages; after: diff pages)
    pc, tot = text_colours(DIR + FILES["live"], list(range(1, 183)))
    report["live_text_colour_total_lum@opacity"] = tot
    json.dump(pc, open(OUT + "live-textcolours.json", "w"))
    pc2, tot2 = text_colours(DIR + FILES["after"], AFTER_DIFF)
    report["after_diffpages_text_colour_total"] = tot2
    print(json.dumps(report, indent=1))


main()
