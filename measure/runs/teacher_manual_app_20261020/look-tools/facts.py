"""Text facts for the two manual PDFs. Prints counts and page numbers only (no Thai text)."""
import json
import os
import re
import subprocess

DIR = "/home/daniebo/Desktop/print-ready/teacher-manual/"
FILES = {
    "live": "Primary-Advantage-Origins-3.1-Teachers-Manual-TH.pdf",
    "after": "Primary-Advantage-Origins-3.1-Teachers-Manual-TH-after-deploy.pdf",
}
OUT = "/home/daniebo/.cache/tm-look/text/"


def pages(path):
    raw = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, check=True).stdout
    parts = raw.split("\f")
    if parts and parts[-1].strip() == "":
        parts = parts[:-1]
    return parts


def main():
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for key, name in FILES.items():
        pg = pages(DIR + name)
        data[key] = pg
        with open(OUT + key + ".txt", "w", encoding="utf-8") as fh:
            for i, p in enumerate(pg, 1):
                fh.write("\n=====PAGE %d=====\n" % i)
                fh.write(p)
    report = {}
    pats = {
        "cjk_U4E00_9FFF": re.compile(r"[一-鿿]"),
        "cjk_ext_3400_4DBF": re.compile(r"[㐀-䶿]"),
        "AI chatbot": re.compile(r"AI chatbot", re.I),
        "Reading Advantage app": re.compile(r"Reading Advantage app", re.I),
        "<span": re.compile(r"<span"),
        "placeholder": re.compile(r"placeholder", re.I),
        "html_tag_any": re.compile(r"</?[a-zA-Z][a-zA-Z0-9]*[ >/]"),
        "emoji_pict": re.compile("[\U0001F300-\U0001FAFF☀-➿⭐⬆✅]"),
        "replacement_char": re.compile("[�]"),
    }
    for key, pg in data.items():
        full = "\n".join(pg)
        rep = {"pages_text": len(pg)}
        for n, rx in pats.items():
            hits = [i + 1 for i, p in enumerate(pg) if rx.search(p)]
            rep[n] = {"count": len(rx.findall(full)), "pages": hits[:40]}
        report[key] = rep
    a, b = data["live"], data["after"]
    diff = [i + 1 for i in range(max(len(a), len(b))) if (a[i] if i < len(a) else None) != (b[i] if i < len(b) else None)]
    report["differing_pages_exact"] = diff
    norm = lambda s: re.sub(r"\s+", " ", s).strip()
    diff2 = [i + 1 for i in range(max(len(a), len(b))) if norm(a[i] if i < len(a) else "") != norm(b[i] if i < len(b) else "")]
    report["differing_pages_ws_normalised"] = diff2
    print(json.dumps(report, indent=1))


main()
