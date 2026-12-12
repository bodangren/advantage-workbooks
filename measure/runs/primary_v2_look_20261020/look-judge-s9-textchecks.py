"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): text-layer checks of a delivered book.

Parameterised by book: python3 -I -B look-judge-s9-textchecks.py <pdf> <printed name> <cefr> <level chip number>
Example: ... Primary-Advantage-Quest-6.1_PDFX-1a.pdf 'Quest 6.1' 'A1+' 6

Reads the text layer of every page with pdftotext (plain and -bbox). It checks:
 1. the table of contents entries against the real start page of each lesson (header strip text);
 2. forbidden strings in the English text (other series or levels, preface words, a doubled book name);
 3. the title, header strip and chip strings of the book;
 4. words outside the page box or within 3 mm of its edge (clipped text);
 5. overlapping word boxes (more than 30 percent of the smaller box);
 6. Thai characters per page and the count of notdef or replacement characters (tofu signs in the text layer).
It prints page numbers, counts and English fragments only. It never prints a Thai character.
"""

import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
PAGE_W, PAGE_H = 594.96, 808.08
MM = 25.4 / 72.0


def run(args):
    """The text output of one command."""
    return subprocess.run(args, check=True, capture_output=True).stdout.decode('utf-8', 'replace')


def words_bbox(pdf):
    """All words with page number and box, from pdftotext -bbox."""
    xml = run(['pdftotext', '-bbox', pdf, '-'])
    pages, cur = [], None
    for line in xml.splitlines():
        if line.strip().startswith('<page '):
            cur = []
            pages.append(cur)
        elif line.strip().startswith('<word '):
            m = re.match(r'\s*<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*)</word>', line)
            if m:
                cur.append((float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4)), m.group(5)))
    return pages


def main():
    pdf, name, cefr, level = sys.argv[1:5]
    n = int(re.search(r'Pages:\s+(\d+)', run(['pdfinfo', pdf])).group(1))
    texts = {p: run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-']) for p in range(1, n + 1)}
    print('pages', n)

    # the forbidden list holds every other series word, other level names and other CEFR texts
    forbid = ['Origins', 'Adventure', 'Legend', 'Hero', 'Preface', 'preface', 'Quest 4', 'Quest 5', 'Quest 6.2', 'Quest 7', name + ' ' + name.split()[-1],
              'Level 4', 'Level 5', 'Level 6.1', 'Level 7', 'A0', 'A2', 'B1', 'B2', 'C1', 'Pre-A1', 'PRE-A1', 'Starters', 'Movers', 'Flyers',
              'Reading Advantage', 'Mastery', 'Tutor']
    strip_re = re.compile(r'Primary Advantage\s*[•·\-]\s*' + re.escape(name) + r'\s*[•·\-]\s*' + re.escape(cefr) + r'(?![\w+\-])')

    # 1. table of contents against lesson start pages
    toc = texts[2]
    entries = re.findall(r'Lesson (\d+):.*?\s(\d{1,3})\s*$', toc, flags=re.M)
    starts = {}
    for p in range(1, n + 1):
        t = texts[p]
        m = re.search(r'LESSON\s+(\d+)', t)
        if m and strip_re.search(t):
            starts.setdefault(int(m.group(1)), p)
    print('ToC entries read', len(entries), 'lesson start pages found (header strip + LESSON n)', len(starts))
    bad = 0
    for k, pg in entries:
        k, pg = int(k), int(pg)
        ok = starts.get(k) == pg
        bad += 0 if ok else 1
        print(f'  ToC lesson {k}: page {pg}; header strip page {starts.get(k)}; {"ok" if ok else "MISMATCH"}')
    print('ToC mismatches', bad)
    back = [re.sub(r'\s+', ' ', THAI.sub('', ln)).strip()[:90] for ln in toc.splitlines() if ln.strip() and 'Lesson' not in ln]
    print('  ToC lines without "Lesson" (English only):', back[:12])

    # 2. forbidden strings
    hits = {}
    for p in range(1, n + 1):
        t = THAI.sub('', texts[p])
        for f in forbid:
            for m in re.finditer(r'(?<![A-Za-z0-9])' + re.escape(f) + r'(?![A-Za-z0-9])', t):
                s = re.sub(r'\s+', ' ', t[max(0, m.start() - 25):m.end() + 25])
                hits.setdefault(f, []).append((p, s))
    print('forbidden string hits:')
    for f, lst in hits.items():
        pages = sorted({p for p, _ in lst})
        print(f'  {f!r}: {len(lst)} hits on pages {pages[:40]}{"..." if len(pages) > 40 else ""}; e.g. {lst[0][1]!r}')
    if not hits:
        print('  none')

    # 3. title, header strip and chips
    for p in (1, 4, n):
        t = THAI.sub('', texts[p])
        wanted = ['Primary Advantage', 'PRIMARY ADVANTAGE', name, name.upper(), 'Level ' + cefr, 'Level ' + level, 'CEFR ' + cefr, cefr]
        print(f'page {p} strings:', [s for s in wanted if s in t])
    hs = [p for p in range(1, n + 1) if strip_re.search(texts[p])]
    print(f'pages with the header strip "Primary Advantage . {name} . {cefr}" ({len(hs)}):', hs)
    chip = [p for p in hs if re.search(r'Level ' + re.escape(level) + r'\s+CEFR ' + re.escape(cefr) + r'(?![\w+\-])', texts[p])]
    print(f'of those, pages with the chips "Level {level}" and "CEFR {cefr}" ({len(chip)}):', chip)
    # any other header strip or chip text on any page
    other = []
    for p in range(1, n + 1):
        for m in re.finditer(r'Primary Advantage\s*[•·\-]\s*([^\n]{1,40})', texts[p]):
            s = re.sub(r'\s+', ' ', m.group(1)).strip()
            if p not in hs:
                other.append((p, s[:40]))
    print('header-strip-like text on pages outside the 14 starts:', other[:10], len(other))

    # 4 to 6. boxes
    pages = words_bbox(pdf)
    print('bbox pages', len(pages))
    near, outside, overlaps, thai_pages, tofu = [], [], [], [], []
    edge = 3.0 / MM
    for i, words in enumerate(pages, start=1):
        for (x0, y0, x1, y1, w) in words:
            if THAI.search(w):
                continue
            if x0 < 0 or y0 < 0 or x1 > PAGE_W or y1 > PAGE_H:
                outside.append((i, round(x0 * MM, 1), round(y0 * MM, 1)))
            elif x0 < edge or y0 < edge or x1 > PAGE_W - edge or y1 > PAGE_H - edge:
                near.append((i, round(x0 * MM, 1), round(y0 * MM, 1)))
        ws = [w for w in words if not THAI.search(w[4])]
        cnt = 0
        ws.sort(key=lambda w: w[0])
        for a in range(len(ws)):
            ax0, ay0, ax1, ay1, _ = ws[a]
            for b in range(a + 1, len(ws)):
                bx0, by0, bx1, by1, _ = ws[b]
                if bx0 >= ax1:
                    break
                iw = min(ax1, bx1) - max(ax0, bx0)
                ih = min(ay1, by1) - max(ay0, by0)
                if iw > 0 and ih > 0:
                    small = min((ax1 - ax0) * (ay1 - ay0), (bx1 - bx0) * (by1 - by0))
                    if small > 0 and iw * ih / small > 0.30:
                        cnt += 1
        if cnt:
            overlaps.append((i, cnt))
        tcount = sum(len(THAI.findall(w[4])) for w in words)
        if tcount:
            thai_pages.append((i, tcount))
        bad = sum(w[4].count('�') + w[4].count('□') for w in words)
        if bad:
            tofu.append((i, bad))
    print('words outside the page box:', outside[:20], len(outside))
    print('words within 3 mm of the page edge (page, x mm, y mm):', near[:20], len(near))
    print('pages with overlapping word boxes (page, pairs):', overlaps[:40], len(overlaps))
    print('pages with Thai characters in the text layer:', len(thai_pages), [p for p, _ in thai_pages][:100])
    print('replacement or box characters in the text layer (page, count):', tofu)


if __name__ == '__main__':
    main()
