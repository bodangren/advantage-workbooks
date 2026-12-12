"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): text-layer checks of the delivered book.

Reads the text layer of every page with pdftotext (plain and -bbox). It checks, for the 227 pages:
 1. the table of contents entries against the real start page of each lesson (header strip text);
 2. forbidden strings in the English text (other series or levels, preface words, a doubled book name);
 3. the title and header strings 'Primary Advantage', 'Quest 5', 'A1';
 4. words outside the page box or within 3 mm of its edge (clipped text);
 5. overlapping word boxes (more than 30 percent of the smaller box);
 6. Thai characters per page and the count of notdef or replacement characters (tofu signs in the text layer).
It prints page numbers, counts and English fragments only. It never prints a Thai character.

Usage: python3 -I -B look-judge-s6-textchecks.py <pdf>
"""

import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
FORBID = ['Origins', 'Adventure', 'Legend', 'Hero', 'Preface', 'preface', 'Quest 4', 'Quest 6', 'Quest 7', 'Quest 5 5',
          'Level 4', 'Level 6', 'A0', 'A2', 'B1', 'B2', 'C1', 'Pre-A1', 'PRE-A1', 'Starters', 'Movers', 'Flyers',
          'Reading Advantage', 'Mastery', 'Tutor']
PAGE_W, PAGE_H = 594.96, 808.08
MM = 25.4 / 72.0


def run(args):
    """The text output of one command."""
    return subprocess.run(args, check=True, capture_output=True).stdout.decode('utf-8', 'replace')


def page_text(pdf, p):
    """The plain text of one page."""
    return run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'])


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
    pdf = sys.argv[1]
    n = int(re.search(r'Pages:\s+(\d+)', run(['pdfinfo', pdf])).group(1))
    texts = {p: page_text(pdf, p) for p in range(1, n + 1)}
    print('pages', n)

    # 1. table of contents against lesson start pages
    toc = texts[2]
    entries = re.findall(r'Lesson (\d+):.*?\s(\d{1,3})\s*$', toc, flags=re.M)
    starts = {}
    for p in range(1, n + 1):
        t = texts[p]
        m = re.search(r'LESSON\s+(\d+)', t)
        if m and 'Primary Advantage' in t and 'Quest 5' in t and 'A1' in t:
            starts.setdefault(int(m.group(1)), p)
    print('ToC entries read', len(entries), 'lesson start pages found', len(starts))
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
        for f in FORBID:
            for m in re.finditer(r'(?<![A-Za-z0-9])' + re.escape(f) + r'(?![A-Za-z0-9])', t):
                s = re.sub(r'\s+', ' ', t[max(0, m.start() - 25):m.end() + 25])
                hits.setdefault(f, []).append((p, s))
    print('forbidden string hits:')
    for f, lst in hits.items():
        pages = sorted({p for p, _ in lst})
        print(f'  {f!r}: {len(lst)} hits on pages {pages[:30]}{"..." if len(pages) > 30 else ""}; e.g. {lst[0][1]!r}')
    if not hits:
        print('  none')

    # 3. title and header strings
    for p in (1, 4):
        t = THAI.sub('', texts[p])
        print(f'page {p} strings:', [s for s in ('Primary Advantage', 'PRIMARY ADVANTAGE', 'Quest 5', 'QUEST 5', 'A1', 'Level A1') if s in t])
    hs = [p for p in range(1, n + 1) if re.search(r'Primary Advantage\s*[•·\-]\s*Quest 5\s*[•·\-]\s*A1', texts[p])]
    print('pages with the header strip "Primary Advantage . Quest 5 . A1":', hs)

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
    print('pages with Thai characters in the text layer:', len(thai_pages), [p for p, _ in thai_pages][:80])
    print('replacement or box characters in the text layer (page, count):', tofu)


if __name__ == '__main__':
    main()
