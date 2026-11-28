"""Look judge p4 re-check (r3) helper: hashes, flats (back|front), the contact sheet of all 22 PNGs.

Run with: python3 -I look-judge-p4-r3-prep.py
Reads the handoff folder, assets/, and the Forge r2 results folder. Writes only under
/home/daniebo/.cache/covers-look-p4/.
"""
import hashlib
import json
import os

from PIL import Image, ImageDraw

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
A = "/home/daniebo/Desktop/Workbooks/assets"
PR = "/home/daniebo/Desktop/print-ready"
FR = "/home/daniebo/Desktop/handoff/levels-5-9-cover-art-rerender-2026-11-28/results"
OUT = "/home/daniebo/.cache/covers-look-p4"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
NEW5 = ["Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.3", "Adventure-9.3"]
R2_NEW3 = {  # the r2 state of the 3 books that were rebuilt in round 2 (front, print)
    "Adventure-8.2": ("d01518a93bea2ed8ac3ae0c458bc463be1b947506d092b4b1212d49fb27c1d0b", "b5974ae1f01e53db382df31f115968c6d35c500a43326e95ca0d1ed699933ff6"),
    "Adventure-9.1": ("c3b28718bad3a4d4398eec8406e5bde4d770c69073faf4ec62c71a5ea473bdc8", "c216d7ab7d4440e92be877ff8b976c2197dcf091fe7c780255141928faf6b9b6"),
    "Adventure-9.2": ("abb2e67bb768f5e5ce1c1e0cbd0bc1680b41b86ac0c7d5750dfea54200dec7da", "0ff88c82b5e9e3d66228d0a994de6310268a32b582edebd908b709b1ee6b1134"),
}


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


old = json.load(open(OUT + "/shas.json"))  # the first run (head 073a72ab)
os.makedirs(OUT + "/flat3", exist_ok=True)
os.makedirs(OUT + "/wide3", exist_ok=True)
res = {}
thumbs_f, thumbs_b = [], []
for b in BOOKS:
    fp = f"{H}/front/PA-{b}-Front Cover.png"
    bp = f"{H}/back/PA-{b}-Back Cover.png"
    pp = f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    wp = f"{A}/PA-{b}-wide.png"
    prp = f"{PR}/Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    r = {"front": sha(fp), "back": sha(bp), "print": sha(pp), "wide": sha(wp)}
    r["front_eq_assets"] = r["front"] == sha(f"{A}/PA-{b}-Front Cover.png")
    r["back_eq_assets"] = r["back"] == sha(f"{A}/PA-{b}-Back Cover.png")
    r["print_eq_print_ready"] = os.path.exists(prp) and r["print"] == sha(prp)
    if b in R2_NEW3:
        base_f, base_p = R2_NEW3[b]
    else:
        base_f, base_p = old[b]["front"], old[b]["print"]
    r["front_changed_vs_prev"] = r["front"] != base_f
    r["back_changed_vs_prev"] = r["back"] != old[b]["back"]
    r["print_changed_vs_prev"] = r["print"] != base_p
    r["wide_changed_vs_prev"] = r["wide"] != old[b]["wide"]
    if b in NEW5:
        short = b.split("-")[1]
        fr = f"{FR}/cover-wide-adventure-{short}-r2-1920x1280.png"
        r["wide_eq_forge_r2"] = sha(fr) == r["wide"]
    res[b] = r
    f = Image.open(fp).convert("RGB")
    k = Image.open(bp).convert("RGB")
    assert f.size == (1474, 2000) and k.size == (1474, 2000), (b, f.size, k.size)
    flat = Image.new("RGB", (2948, 2000))
    flat.paste(k, (0, 0))
    flat.paste(f, (1474, 0))
    flat.resize((1474, 1000), Image.LANCZOS).save(f"{OUT}/flat3/{b}.png")
    flat.save(f"{OUT}/flat3/{b}-full.png")
    w = Image.open(wp).convert("RGB")
    r["wide_size"] = list(w.size)
    w.save(f"{OUT}/wide3/{b}.png")
    thumbs_f.append(f.resize((300, 407), Image.LANCZOS))
    thumbs_b.append(k.resize((300, 407), Image.LANCZOS))

cw, ch, lab = 300, 407, 24
sheet = Image.new("RGB", (cw * 11, (ch + lab) * 2), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for i, b in enumerate(BOOKS):
    sheet.paste(thumbs_f[i], (i * cw, lab))
    sheet.paste(thumbs_b[i], (i * cw, lab * 2 + ch))
    d.text((i * cw + 4, 6), f"{b} front", fill=(0, 0, 0))
    d.text((i * cw + 4, lab + ch + 6), f"{b} back", fill=(0, 0, 0))
sheet.save(OUT + "/r3-contact-all11.png")
json.dump(res, open(OUT + "/shas-r3.json", "w"), indent=1)
for b in BOOKS:
    r = res[b]
    print(b, {k: v for k, v in r.items() if k not in ("front", "back", "print", "wide")})
print("sheet", sheet.size, sha(OUT + "/r3-contact-all11.png"))
