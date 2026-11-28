"""Independent facts of the delivered manual PDFs. Prints counts and numbers only, never page text.

Usage: python3 -I facts2.py <pdf> [<pdf> ...]
"""
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

MM = 25.4 / 72
CJK = re.compile(r"[一-鿿㐀-䶿]")
EMOJI = re.compile("[☀-➿⬀-⯿️\U0001f000-\U0001faff]")
FORBID = {
    "Reading Advantage": re.compile(r"Reading Advantage", re.I),
    "AI chatbot": re.compile(r"AI chatbot", re.I),
    "chat bot": re.compile(r"chat ?bot", re.I),
    "span tag": re.compile(r"<span|</span>|class="),
    "placeholder": re.compile(r"placeholder", re.I),
    "undefined/NaN": re.compile(r"\bundefined\b|\bNaN\b"),
}


def run(*a):
    return subprocess.run(list(a), capture_output=True, text=True, check=True).stdout


def main() -> int:
    for pdf in sys.argv[1:]:
        print("==", pdf.rsplit("/", 1)[-1])
        info = run("pdfinfo", "-f", "1", "-l", "9999", pdf)
        pages = int(re.search(r"^Pages:\s+(\d+)", info, re.M).group(1))
        sizes = set(re.findall(r"^Page\s+\d+ size:\s+([\d.]+ x [\d.]+) pts", info, re.M))
        print("pages", pages, "distinct page sizes", sorted(sizes))
        fonts = run("pdffonts", pdf).splitlines()[2:]
        type3 = [l for l in fonts if "Type 3" in l]
        # pdffonts columns: name type encoding emb sub uni object-ID; "emb" is the first yes/no column.
        notemb = [l for l in fonts if len(l.split()) >= 7 and l.split()[-5] != "yes"]
        print("fonts", len(fonts), "type3", len(type3), "not embedded", len(notemb))
        full = run("pdftotext", "-layout", pdf, "-")
        print("cjk", len(CJK.findall(full)), "emoji", len(EMOJI.findall(full)))
        for k, rx in FORBID.items():
            print("  forbid", k, len(rx.findall(full)))
        # Footer and body bounds from word boxes.
        xml = run("pdftotext", "-bbox", pdf, "-")
        root = ET.fromstring(re.sub(r"<!DOCTYPE[^>]*>", "", xml))
        ns = {"h": "http://www.w3.org/1999/xhtml"}
        foot_bottom, body_bottom, left, right, top = [], [], [], [], []
        for page in root.iterfind(".//h:page", ns):
            h = float(page.get("height"))
            w = float(page.get("width"))
            words = [(float(x.get("xMin")), float(x.get("yMin")), float(x.get("xMax")), float(x.get("yMax"))) for x in page.iterfind("h:word", ns)]
            if not words:
                continue
            ymax_sorted = sorted(words, key=lambda t: t[3])
            foot = ymax_sorted[-1]
            foot_bottom.append((h - foot[3]) * MM)
            body = [t for t in words if t is not foot and t[1] < foot[1] - 2]
            if body:
                body_bottom.append((h - max(t[3] for t in body)) * MM)
            left.append(min(t[0] for t in words) * MM)
            right.append((w - max(t[2] for t in words)) * MM)
            top.append(min(t[1] for t in words) * MM)
        def r(xs):
            return f"min {min(xs):.1f} max {max(xs):.1f} (n={len(xs)})"
        print("text edge distance mm  footer-from-bottom:", r(foot_bottom))
        print("  body-bottom:", r(body_bottom), "| left:", r(left), "| right:", r(right), "| top:", r(top))
    return 0


sys.exit(main())
