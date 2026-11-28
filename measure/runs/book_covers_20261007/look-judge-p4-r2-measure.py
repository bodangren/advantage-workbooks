"""Look judge p4 re-check (r2) helper: hashes, old against new fronts, title ink and star gap, band crops.

Run with: python3 -I look-judge-p4-r2-measure.py
Reads the handoff folder, assets/, and git objects (read only). Writes only under
/home/daniebo/.cache/covers-look-p4/.
"""
import hashlib
import json
import os
import subprocess

from PIL import Image, ImageChops

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
REPO = "/home/daniebo/Desktop/Workbooks"
PR = "/home/daniebo/Desktop/print-ready"
OUT = "/home/daniebo/.cache/covers-look-p4"
OLD_HEAD = "073a72ab7b8b5a05cd27510417ad6e6d65f7b618"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
NEW = ["Adventure-8.2", "Adventure-9.1", "Adventure-9.2"]
os.makedirs(OUT + "/r2", exist_ok=True)
os.makedirs(OUT + "/old-fronts", exist_ok=True)


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha(path):
    with open(path, "rb") as f:
        return sha_bytes(f.read())


old = json.load(open(OUT + "/shas.json"))
res = {"hashes": {}, "diff": {}, "title": {}}

# A. hashes: handoff against assets, against print-ready, against the earlier run
for b in BOOKS:
    fh = sha(f"{H}/front/PA-{b}-Front Cover.png")
    fa = sha(f"{REPO}/assets/PA-{b}-Front Cover.png")
    bh = sha(f"{H}/back/PA-{b}-Back Cover.png")
    ba = sha(f"{REPO}/assets/PA-{b}-Back Cover.png")
    ph = sha(f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    pp = sha(f"{PR}/Primary-Advantage-{b}-Cover_PDFX-1a.pdf") if os.path.exists(f"{PR}/Primary-Advantage-{b}-Cover_PDFX-1a.pdf") else None
    res["hashes"][b] = {
        "front": fh, "back": bh, "print": ph,
        "front_eq_assets": fh == fa, "back_eq_assets": bh == ba, "print_eq_print_ready": ph == pp,
        "front_changed_vs_r1": fh != old[b]["front"],
        "back_changed_vs_r1": bh != old[b]["back"],
        "print_changed_vs_r1": ph != old[b]["print"],
    }

# B. old fronts of the 3 books from git (the audited head of the first run)
for b in NEW:
    blob = subprocess.check_output(["git", "-C", REPO, "show", f"{OLD_HEAD}:assets/PA-{b}-Front Cover.png"])
    assert sha_bytes(blob) == old[b]["front"], b
    with open(f"{OUT}/old-fronts/{b}.png", "wb") as f:
        f.write(blob)


def front(b, which):
    p = f"{OUT}/old-fronts/{b}.png" if which == "old" else f"{H}/front/PA-{b}-Front Cover.png"
    return Image.open(p).convert("RGB")


# C. old against new: the box of the changed pixels (any channel difference above 6)
for b in NEW:
    o, n = front(b, "old"), front(b, "new")
    d = ImageChops.difference(o, n).convert("L").point(lambda v: 255 if v > 6 else 0)
    res["diff"][b] = {"bbox": d.getbbox(), "changed_px": sum(1 for v in d.getdata() if v)}

# D. title ink and the star gap, measured on the front PNG with the kit frame as the guide
frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGB").resize((1474, 2000), Image.LANCZOS)
fp = frame.load()
CX = 737
PX_PER_PX = 794 / 1474  # CSS px per PNG px


def free_interval(y):
    mid = fp[CX, y]

    def near(x):
        p = fp[x, y]
        return sum((p[i] - mid[i]) ** 2 for i in range(3)) ** 0.5 < 45

    l = CX
    while l > 0 and near(l - 1):
        l -= 1
    r = CX
    while r < 1473 and near(r + 1):
        r += 1
    return l, r


def title_measure(im):
    """Ink = a near-white pixel of the front that differs from the kit frame (the frame has no title)."""
    px = im.load()
    rows = []
    for y in range(1715, 1845):  # the text rows (the changed box of the fix is y 1723 to 1834)
        l, r = free_interval(y)
        if r - l < 700:  # not the banner body
            continue
        runs = []
        start = prev = None
        for x in range(l + 1, r):
            p = px[x, y]
            f = fp[x, y]
            if min(p) > 170 and sum((p[i] - f[i]) ** 2 for i in range(3)) ** 0.5 > 70:
                if start is None:
                    start = prev = x
                elif x == prev + 1:
                    prev = x
                else:
                    runs.append((start, prev))
                    start = prev = x
        if start is not None:
            runs.append((start, prev))
        runs = [t for t in runs if t[1] - t[0] + 1 >= 4]  # drop 1 to 3 px edge artifacts of the frame
        first = runs[0][0] if runs else -1
        last = runs[-1][1] if runs else -1
        rows.append((y, l, r, first, last))
    ink = [t for t in rows if t[3] >= 0]
    if not ink:
        return None
    y0, y1 = ink[0][0], ink[-1][0]
    xmin = min(t[3] for t in ink)
    xmax = max(t[4] for t in ink)
    gl = min(t[3] - t[1] for t in ink)
    gr = min(t[2] - t[4] for t in ink)
    # banner center: the middle of the free interval at the median ink row
    mid_t = ink[len(ink) // 2]
    bc = (mid_t[1] + mid_t[2]) / 2
    return {
        "ink_x": [xmin, xmax], "ink_w_px": xmax - xmin + 1, "ink_y": [y0, y1], "ink_h_px": y1 - y0 + 1,
        "gap_left_px": gl, "gap_right_px": gr,
        "gap_left_css": round(gl * PX_PER_PX, 1), "gap_right_css": round(gr * PX_PER_PX, 1),
        "ink_center": (xmin + xmax) / 2, "banner_center": bc,
        "center_offset_px": round((xmin + xmax) / 2 - bc, 1),
        "free_w_px": mid_t[2] - mid_t[1],
    }


for b in BOOKS:
    res["title"][b] = {"now": title_measure(front(b, "new"))}
for b in NEW:
    res["title"][b]["r1"] = title_measure(front(b, "old"))

# E. band crops: the 3 books before and after, and all 11 now
box = (140, 1640, 1334, 1960)
w, h = box[2] - box[0], box[3] - box[1]
s = Image.new("RGB", (w * 2 + 8, h * 3 + 16), (255, 0, 255))
for i, b in enumerate(NEW):
    s.paste(front(b, "old").crop(box), (0, i * (h + 8)))
    s.paste(front(b, "new").crop(box), (w + 8, i * (h + 8)))
s.resize((s.width * 2 // 3, s.height * 2 // 3), Image.LANCZOS).save(OUT + "/r2/band-old-vs-new.png")
s = Image.new("RGB", (w, h * 11), (255, 255, 255))
for i, b in enumerate(BOOKS):
    s.paste(front(b, "new").crop(box), (0, i * h))
s.resize((w // 2, h * 11 // 2), Image.LANCZOS).save(OUT + "/r2/band-all11.png")

json.dump(res, open(OUT + "/r2/measure.json", "w"), indent=1)
print(json.dumps(res["hashes"], indent=0)[:6000])
print("DIFF", json.dumps(res["diff"]))
for b in BOOKS:
    t = res["title"][b]
    n = t["now"]
    line = f"{b:14s} now: ink_w={n['ink_w_px']} ink_h={n['ink_h_px']} gapL={n['gap_left_px']}px/{n['gap_left_css']}css gapR={n['gap_right_px']}px/{n['gap_right_css']}css center_off={n['center_offset_px']} free_w={n['free_w_px']}"
    if "r1" in t:
        r = t["r1"]
        line += f" | r1: ink_w={r['ink_w_px']} ink_h={r['ink_h_px']} gapL={r['gap_left_px']} gapR={r['gap_right_px']} center_off={r['center_offset_px']}"
    print(line)
