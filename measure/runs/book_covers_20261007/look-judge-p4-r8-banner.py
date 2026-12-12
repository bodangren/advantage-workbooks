"""Look judge p4 r8 (run 10505): independent banner measures for the 11 level 5-9 fronts at c964535c.

1. The scaled logo, rebuilt with PIL from assets/cover-kit/front-frame.png (not the TypeScript code): the lowest logo row at
   alpha >= 1 (rule of the earlier rounds: 3 or more sampled pixels) and at alpha >= 128, in kit rows and front px.
2. The real front PNG against the banner-free cut of its wide picture: the registration (shift search) and, per
   column band, the lowest row where the front differs from the picture by more than a noise level. That is the
   banner bottom read from the real front pixels, not from the frame.
3. The level bar rows on the scaled frame (distance to the top trim edge in mm).

Run with: python3 -I look-judge-p4-r8-banner.py
Reads assets/ at the working tree (equal to c964535c: git status clean for assets). Writes only under /home/daniebo/.cache/covers-look-r8/.
"""
import json
import os

from PIL import Image, ImageChops, ImageFilter

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8"
os.makedirs(OUT, exist_ok=True)
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]
SCALE = 0.736
KIT_W, KIT_H = 2480, 3366
FW, FH = 1474, 2000


def alpha_rows(alpha, thr, min_count=3):
    """Top and bottom rows with at least min_count pixels of alpha >= thr."""
    w, h = alpha.size
    px = alpha.load()
    bottom = top = None
    for y in range(h):
        n = 0
        for x in range(w):
            if px[x, y] >= thr:
                n += 1
                if n >= min_count:
                    break
        if n >= min_count:
            if top is None:
                top = y
            bottom = y
    return top, bottom


def alpha_cols(alpha, thr):
    w, h = alpha.size
    px = alpha.load()
    cols = [x for x in range(w) if any(px[x, y] >= thr for y in range(0, h, 2))]
    return cols[0], cols[-1]


def build_scaled_frame():
    frame = Image.open(f"{ROOT}/assets/cover-kit/front-frame.png").convert("RGBA")
    assert frame.size == (KIT_W, KIT_H)
    bar_ink, bar_end, logo_top_ink, cx, card_start = 63, 319, 338, 1219, 2000
    logo_band = frame.crop((0, bar_end, KIT_W, card_start))
    nw, nh = round(KIT_W * SCALE), round((card_start - bar_end) * SCALE)
    logo = logo_band.resize((nw, nh), Image.LANCZOS)
    out = Image.new("RGBA", (KIT_W, KIT_H), (0, 0, 0, 0))
    out.alpha_composite(frame.crop((0, bar_ink, KIT_W, bar_end)), (0, 0))
    left = round(cx * (1 - SCALE))
    top = round(236 - (logo_top_ink - bar_end) * SCALE)
    out.alpha_composite(logo, (left, top))
    out.alpha_composite(frame.crop((0, card_start, KIT_W, KIT_H)), (0, card_start))
    return frame, out, (left, top, nw, nh)


def main():
    res = {"scale": SCALE}
    frame, mine, geom = build_scaled_frame()
    mine.save(f"{OUT}/my-scaled-frame.png")
    res["logo_paste"] = {"left": geom[0], "top": geom[1], "w": geom[2], "h": geom[3]}
    a = mine.split()[3]
    logo_alpha = a.crop((0, 300, KIT_W, 2000))
    for thr in (1, 128):
        t, b = alpha_rows(logo_alpha, thr)
        res[f"logo_alpha{thr}"] = {"top_kit": t + 300, "bottom_kit": b + 300,
                                   "bottom_front_px": round((b + 300) * FH / KIT_H, 2),
                                   "top_front_px": round((t + 300) * FH / KIT_H, 2)}
    c0, c1 = alpha_cols(logo_alpha, 128)
    res["logo_cols_alpha128_kit"] = [c0, c1]
    res["logo_width_mm_alpha128"] = round((c1 - c0 + 1) * 210.0 / KIT_W, 2)
    fa = frame.split()[3].crop((0, 320, KIT_W, 2000))
    f0, f1 = alpha_cols(fa, 128)
    res["unscaled_logo_cols_alpha128_kit"] = [f0, f1]
    res["unscaled_logo_width_mm_alpha128"] = round((f1 - f0 + 1) * 210.0 / KIT_W, 2)
    res["width_ratio"] = round((c1 - c0 + 1) / (f1 - f0 + 1), 4)
    t1, b1 = alpha_rows(fa, 128)
    res["unscaled_logo_rows_alpha128_kit"] = [t1 + 320, b1 + 320]
    res["height_ratio_alpha128"] = round((res["logo_alpha128"]["bottom_kit"] - res["logo_alpha128"]["top_kit"]) / (b1 - t1), 4)

    bar_alpha = a.crop((0, 0, KIT_W, 300))
    bt, bb = alpha_rows(bar_alpha, 1, 3)
    bt128, bb128 = alpha_rows(bar_alpha, 128, 3)
    res["level_bar_alpha1_rows_kit"] = [bt, bb]
    res["level_bar_alpha128_rows_kit"] = [bt128, bb128]
    res["level_bar_top_to_trim_mm_alpha128"] = round(bt128 * 210.0 / KIT_W, 3)

    books = {}
    lx0 = round(c0 * FW / KIT_W) - 6
    lx1 = round(c1 * FW / KIT_W) + 6
    for b in BOOKS:
        front = Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")
        wide = Image.open(f"{ROOT}/assets/PA-{b}-wide.png").convert("RGB")
        base = wide.crop((960, 0, 1903, 1280)).resize((FW, FH), Image.LANCZOS)
        best = None
        fr_free = front.crop((100, 1000, 1374, 1500))
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                bs = base.crop((100 + dx, 1000 + dy, 1374 + dx, 1500 + dy))
                d = ImageChops.difference(fr_free, bs)
                s = sum(sum(px) for px in d.resize((127, 50), Image.BOX).getdata()) / (127 * 50 * 3)
                if best is None or s < best[0]:
                    best = (s, dx, dy)
        s, dx, dy = best
        aligned = Image.new("RGB", (FW, FH))
        aligned.paste(base.crop((dx, dy, FW + dx, FH + dy)), (0, 0))
        diff = ImageChops.difference(front, aligned).convert("L").filter(ImageFilter.MaxFilter(3))
        dpx = diff.load()
        bands = []
        for x0 in range(lx0, lx1, 40):
            low = None
            for y in range(900, 200, -1):
                n = 0
                for x in range(x0, min(x0 + 40, lx1)):
                    if dpx[x, y] >= 40:
                        n += 1
                        if n >= 3:
                            break
                if n >= 3:
                    low = y
                    break
            bands.append([x0, low])
        lows = [v for _, v in bands if v is not None]
        books[b] = {"registration": {"dx": dx, "dy": dy, "mean_abs_diff_free_area": round(s, 2)},
                    "front_diff_banner_bottom_max_px": max(lows), "bands": bands}
        print(b, "shift", (dx, dy), "free-area diff", round(s, 2), "banner bottom from front diff (max over bands):", max(lows), flush=True)
        aligned.save(f"{OUT}/aligned-{b}.png")
    res["books"] = books
    json.dump(res, open(f"{OUT}/banner-measure.json", "w"), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != "books"}, indent=1))


main()
