"""The S5 proof checks P1 to P21 at book scale (track primary_v2_look_20261020, Phase S6).

This is the S6 mode of the S5 driver `checks.py`. It loads that driver for the page-reading
functions and keeps the check names P1 to P21. The scale changes follow test-strategy.md,
part Phase S6, table "The S5 checks P1 to P20 at book scale" (P21 was added by the S9 fix
round 2): the book PDF replaces the two proof PDFs, and each lesson check runs once for each
of the 14 lessons on the page range of that lesson. The driver prints counts, file names, and
English step names only. It prints no Thai text.

Usage: python3 -I -B checks-s6.py --check P1 ... | --assemble | --v09 | --qr
"""

import argparse
import collections
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata

from PIL import Image, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402

S5 = L.S5
NAMES, STEPS, CLASSIC_ONLY = S5.NAMES, S5.STEPS, S5.CLASSIC_ONLY
RESULTS = L.GATES
MANIFEST = L.MANIFEST
SCOPE = L.SCOPE
REGISTRY_FILE = L.REGISTRY_FILE
SERIES, LEVEL = L.NAME, L.CEFR
TMP = os.path.expanduser('~/.cache/tmp')
_CACHE = {}


def book():
    """The book data, read once: page texts, flat texts, lesson ranges, and step rows."""
    if not _CACHE:
        texts = L.page_texts(L.BOOK)
        ranges = L.lesson_ranges(texts)
        _CACHE.update({
            'texts': texts,
            'flat': [L.flat(t) for t in texts],
            'ranges': ranges,
            'rows': L.step_rows(L.BOOK, texts, ranges),
            'images': S5.pdf_image_ppi(L.BOOK),
        })
    return _CACHE


def lesson_text(number):
    """The text of one lesson, without whitespace."""
    data = book()
    a, b = data['ranges'][number]
    return re.sub(r'\s+', '', ''.join(data['texts'][a - 1:b]))


def lesson_images(number):
    """The images of one lesson in document order: page, width px, height px, x ppi, y ppi."""
    data = book()
    a, b = data['ranges'][number]
    return [row for row in data['images'] if a <= row[0] <= b]


def filtered(number):
    """The Thai-filtered package of a lesson."""
    path = os.path.join(L.FILTERED, L.PKG_REL, f'l{number:02d}.json')
    with open(path, encoding='utf-8') as handle:
        return json.load(handle)


def paragraph_start_n(number, words=6):
    """The first words of paragraph 1 of the filtered package."""
    paragraphs = (filtered(number).get('text') or {}).get('paragraphs') or []
    first = paragraphs[0] if paragraphs else ''
    body = first if isinstance(first, str) else (first.get('text') or '')
    return ' '.join(str(body).split()[:words])


def line_tokens(text):
    """The white-space tokens of a text, with a hyphen at the end of a line joined to the first word of the next line.

    A CRLF or a lone CR is a line break. Only a hyphen that is followed at once by a line break is joined.
    A hyphen followed by a space keeps the space. A compound word that has its hyphen inside one word keeps the hyphen.
    """
    return re.sub(r'-\n\s*', '-', re.sub(r'\r\n?', '\n', text)).split()


def article_start_tokens(number, words=12):
    """The first whole words of paragraph 1 of the filtered package, with the line-end rule applied to the source first."""
    paragraphs = (filtered(number).get('text') or {}).get('paragraphs') or []
    first = paragraphs[0] if paragraphs else ''
    body = first if isinstance(first, str) else (first.get('text') or '')
    return line_tokens(str(body))[:words]


def page_body_tokens(text):
    """The tokens of one page, without the running header line and without the footer (the `Page n` line and every line after it)."""
    kept = []
    for ln in text.splitlines():
        if re.match(r'\s*Page \d+', ln):
            break
        if 'Primary Advantage \u2022' not in ln:
            kept.append(ln)
    return line_tokens('\n'.join(kept))


def sequence_starts(tokens, wanted):
    """The start indexes of the list `wanted` in the list `tokens`, as complete tokens in sequence."""
    size = len(wanted)
    return [i for i in range(len(tokens) - size + 1) if tokens[i:i + size] == wanted] if size else []


# On every hero page the article body starts right after the last line of the marking key ("= save this sentence")
# and the paragraph number "1" (56 of 56 lessons of Quest 5, Quest 6.1, Quest 6.2 and Adventure 7.2).
ARTICLE_ANCHOR = ['save', 'this', 'sentence', '1']


def sha(path):
    """The SHA-256 of a file."""
    return S5.sha256(path)


def check_p1():
    """P1: every page of the book is 210 x 285 mm (the Chrome book and the delivered file)."""
    lines, ok = [], True
    for tag, pdf in (('book', L.BOOK), ('delivered', L.DELIV)):
        info = S5.pdfinfo(pdf)
        match = re.search(r'^Page size:\s+([\d.]+) x ([\d.]+) pts', info, re.M)
        if not match:
            lines.append(f'P1 {tag}: FAIL no labeled Page size')
            ok = False
            continue
        w, h = float(match.group(1)), float(match.group(2))
        good = abs(w - S5.PAGE['width']) <= S5.PAGE['slack'] and abs(h - S5.PAGE['height']) <= S5.PAGE['slack']
        mixed = 'variable' in info.lower() or len(re.findall(r'^Page\s+\d+ size', info, re.M)) > 0
        lines.append(f'P1 {tag}: page_size {w} x {h} pt (want {S5.PAGE["width"]} x {S5.PAGE["height"]}, slack {S5.PAGE["slack"]}), pages {S5.page_count(pdf)}, per_page_sizes_listed {mixed}')
        ok = ok and good and not mixed
    return ok, lines


def fonts_of(pdf):
    """The font rows of a PDF."""
    out = subprocess.run(['pdffonts', pdf], capture_output=True, text=True).stdout
    rows = [line.split() for line in out.splitlines() if line.strip() and not line.startswith('-')]
    return [row for row in rows if row and row[0] != 'name']


def check_p2():
    """P2: the faces of the book are listed, embedded, and none is Type 3."""
    lines, ok = [], True
    for tag, pdf in (('book', L.BOOK), ('delivered', L.DELIV)):
        rows = fonts_of(pdf)
        type3 = [row[0] for row in rows if 'Type 3' in ' '.join(row)]
        loose = [row[0] for row in rows if len(row) < 5 or row[-5] != 'yes']
        lines.append(f'P2 {tag}: fonts {len(rows)}, type3 {len(type3)}, not_embedded {len(loose)}')
        ok = ok and bool(rows) and not type3 and not loose
    return ok, lines


def check_p3():
    """P3: in each lesson, each of the 13 names occurs once in the S4.1 order, and no classic-only name occurs."""
    lines, ok = [], True
    bad = 0
    for number in range(1, 15):
        text = lesson_text(number)
        counts = {name: text.count(re.sub(r'\s+', '', name)) for name in NAMES}
        missing = [n for n in NAMES if counts[n] == 0]
        doubled = [n for n in NAMES if counts[n] > 1]
        positions = [text.find(re.sub(r'\s+', '', n)) for n in NAMES]
        order_ok = not missing and all(positions[i] < positions[i + 1] for i in range(len(positions) - 1))
        classic = [n for n in CLASSIC_ONLY if re.sub(r'\s+', '', n) in text]
        good = not missing and not doubled and order_ok and not classic
        bad += 0 if good else 1
        lines.append(f'P3 lesson {number}: names_present {len(NAMES) - len(missing)} of {len(NAMES)}, once_each {not doubled}, in_order {order_ok}, classic_only_present {len(classic)}')
        for label, items in (('missing', missing), ('name occurs more than once', doubled), ('classic names present', classic)):
            if items:
                lines.append(f'P3 lesson {number}: {label} {", ".join(items)}')
        ok = ok and good
    whole = re.sub(r'\s+', '', ''.join(book()['texts']))
    classic_book = [n for n in CLASSIC_ONLY if re.sub(r'\s+', '', n) in whole]
    lines.append(f'P3 book: lessons failing {bad} of 14, classic_only_names_anywhere_in_book {len(classic_book)}{" (" + ", ".join(classic_book) + ")" if classic_book else ""}')
    ok = ok and not classic_book
    return ok, lines


def pagebox_from_v01():
    """The page-box count that `make-book-pdf.ts` printed on its done line (gate S6-V01)."""
    path = os.path.join(L.GATES, 'v01.txt')
    if not os.path.isfile(path):
        return 0
    match = re.search(r'\((\d+) lessons, (\d+) pages', open(path, encoding='utf-8').read())
    return int(match.group(2)) if match else 0


def sheet_pages():
    """The pages that the contact sheets cover, and whether each sheet file exists."""
    path = os.path.join(L.LOOK, 'sheets', 'sheets.tsv')
    covered = set()
    for row in open(path, encoding='utf-8').read().splitlines()[1:]:
        name, first, last = row.split('\t')
        if os.path.getsize(os.path.join(L.LOOK, 'sheets', name)) > 0:
            covered.update(range(int(first), int(last) + 1))
    return covered


def check_p4():
    """P4: the page count of the book equals the page-box count, the tile count, and the index rows."""
    pages = S5.page_count(L.BOOK)
    boxes = pagebox_from_v01()
    tiles = len([n for n in os.listdir(os.path.join(L.LOOK, 'pages')) if n.endswith('.png')])
    rows = len(open(os.path.join(L.LOOK, 'page-index.tsv'), encoding='utf-8').read().splitlines()) - 1
    delivered = S5.page_count(L.DELIV)
    # The English text of every page of the delivered file equals that of the Chrome book (ASCII letters and digits only).
    # The text layer of a PDF/X file loses the ligature glyphs (fi, fl, ff, ft, tt) and reads in another
    # order. So the test compares, for every page, the multiset of the English letters and digits without
    # the four ligature letters f, i, l, and t. The look judge reads the delivered file itself.
    def letters(text):
        return collections.Counter(re.sub(r'[^A-Za-z0-9]|[fFiIlLtT]', '', unicodedata.normalize('NFKC', text)))
    ascii_book = [letters(t) for t in L.page_texts(L.BOOK)]
    ascii_deliv = [letters(t) for t in L.page_texts(L.DELIV)]
    same = sum(1 for a, b in zip(ascii_book, ascii_deliv) if a == b)
    lines = [f'P4 book: pdf_pages {pages}, page_boxes {boxes}, tiles {tiles}, index_rows {rows}, delivered_pages {delivered}, delivered_pages_with_same_english_letters {same} of {len(ascii_book)}']
    return pages > 0 and pages == boxes == tiles == rows == delivered and same == len(ascii_book) == pages, lines


def check_p5():
    """P5: one tile per page; the step data of each row; the capture file of each step; the caption fits."""
    lines = []
    data = book()
    rows = data['rows']
    index = json.load(open(os.path.join(L.LOOK, 'page-index.json'), encoding='utf-8'))['index']
    covered = sheet_pages()
    font = ImageFont.truetype(S5.FONT_FILE, 20)
    problems, pairs = [], 0
    for row, item in zip(rows, index):
        page = row['page']
        tile = os.path.join(L.LOOK, item['tile'])
        if not os.path.isfile(tile):
            problems.append(f'page {page} has no tile')
        else:
            with Image.open(tile) as image:
                if abs(image.width - 661) > 2 or abs(image.height - 898) > 2:
                    problems.append(f'page {page} tile {image.width}x{image.height}')
        if page not in covered:
            problems.append(f'page {page} is on no contact sheet')
        if item['page'] != page:
            problems.append(f'index row {item["page"]} is not page {page}')
        if (item['primary_step'], item['also_starts'], item['continued_step'], item['translation']) != (row['primary'], row['others'], row['continued'], row['translation']):
            problems.append(f'page {page} index step data differs from the book PDF')
        step = row['primary']
        if step:
            capture = STEPS[step][1]
            if capture:
                if os.path.isfile(os.path.join(S5.CAPTURES, capture)):
                    pairs += 1
                else:
                    problems.append(f'page {page} capture file missing {capture}')
        caption = f"p{page} {item['section']}"
        if font.getlength(caption) > 330:
            problems.append(f'page {page} caption is {round(font.getlength(caption))} px of 330')
        starts = ([row['primary']] if row['primary'] and not row['continued'] else []) + list(row['others'])
        second = ('starts ' + ','.join(str(n) for n in starts)) if starts else ''
        if row['continued']:
            second = (second + ', ' if second else '') + f"cont. step {row['continued']}"
        if font.getlength(second) > 330:
            problems.append(f'page {page} second caption line is {round(font.getlength(second))} px of 330')
    lines.append(f'P5 book: tiles {len(index)} of {S5.page_count(L.BOOK)} pages, sheets cover {len(covered)} pages, capture_pairs {pairs}')
    if problems:
        lines.append(f'P5 book: problems {"; ".join(problems[:12])}')
    ok = not problems and len(index) == S5.page_count(L.BOOK) == len(covered)
    return ok, lines


def check_p6():
    """P6: the 14 filtered packages hold 0 Thai characters; the book HTML stays untracked."""
    total, files = 0, 0
    for number in range(1, 15):
        path = os.path.join(L.FILTERED, L.PKG_REL, f'l{number:02d}.json')
        if os.path.isfile(path):
            total += len(S5.THAI.findall(open(path, encoding='utf-8').read()))
            files += 1
    tracked = 0
    for name in L.BOOK_HTML:
        result = subprocess.run(['git', '-C', L.REPO, 'ls-files', '--error-unmatch', os.path.join(L.F, name)], capture_output=True, text=True)
        tracked += 1 if result.returncode == 0 else 0
    lines = [f'P6: filtered files {files}, thai characters {total}', f'P6: book HTML files tracked by git {tracked} of 3 (the Thai files stay outside the repository)']
    return files == 14 and total == 0 and tracked == 0, lines


def check_p7():
    """P7: the book body is chibi-quest, and the print copy holds no unpkg tag."""
    html = open(os.path.join(L.F, L.BOOK_HTML[0]), encoding='utf-8').read()
    body = re.search(r'<body[^>]*>', html)
    first = body.group(0) if body else ''
    classic = html.count('look-classic')
    copy = open(os.path.join(L.F, L.BOOK_HTML[1]), encoding='utf-8').read()
    stripped = copy.count('unpkg')
    lines = [f'P7 book: first_body_tag_holds_chibi {"look-chibi-quest" in first}, classic_class_count {classic}, print_copy_unpkg {stripped}']
    return 'look-chibi-quest' in first and classic == 0 and stripped == 0, lines


def manifest_values():
    """The key and digest pairs of the manifest file."""
    values = {}
    for line in open(MANIFEST, encoding='utf-8').read().splitlines():
        parts = line.split(' ')
        # A name can hold spaces (the project file names), so the kind is the first word and the digest the last.
        if len(parts) >= 3 and re.fullmatch(r'[0-9a-f]{64}', parts[-1]):
            values[(parts[0], ' '.join(parts[1:-1]))] = parts[-1]
    return values


def manifest_targets():
    """Every file that the manifest names, as (kind, name, path)."""
    targets = [('delivered', 'book', L.DELIV), ('book', L.PROJECT_ID, L.BOOK)]
    targets += [('html', L.PROJECT_ID, os.path.join(L.F, L.BOOK_HTML[0])), ('print', L.PROJECT_ID, os.path.join(L.F, L.BOOK_HTML[1])),
                ('local', L.PROJECT_ID, os.path.join(L.F, L.BOOK_HTML[2]))]
    for number, path in enumerate(L.PACKAGES, 1):
        targets.append(('package', f'l{number:02d}', path))
    targets.append(('project', 'project.json', os.path.join(L.PROJECT, 'project.json')))
    for name in sorted(os.listdir(L.PROJECT)):
        if name != 'project.json':
            targets.append(('project', name, os.path.join(L.PROJECT, name)))
    lessons = os.path.join(L.F, 'lessons', L.NAME_HYPHEN)
    for name in sorted(os.listdir(lessons)):
        if name.endswith('.pdf') and not name.endswith('-pdfx1a.pdf'):
            targets.append(('lessonpdf', name, os.path.join(lessons, name)))
    for name in sorted(os.listdir(os.path.join(L.LOOK, 'sheets'))):
        if name.endswith('.jpg'):
            targets.append(('contact', name, os.path.join(L.LOOK, 'sheets', name)))
    return targets


def check_p8():
    """P8: the manifest matches the packages, the project files, the book, the sheets, and the render scope."""
    lines, ok = [], True
    if not os.path.isfile(MANIFEST):
        return False, ['P8: FAIL no manifest']
    text = open(MANIFEST, encoding='utf-8').read()
    head = re.search(r'^git_head (\S+)$', text, re.M)
    if not head or not S5.COMMIT_ID.fullmatch(head.group(1)):
        return False, ['P8: FAIL the manifest has no valid git_head line']
    built = head.group(1)
    now = subprocess.run(['git', '-C', L.REPO, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
    product = subprocess.run(['git', '-C', L.REPO, 'diff', '--quiet', '--end-of-options', built, now, '--', *SCOPE], capture_output=True, text=True)
    changed = product.returncode != 0
    lines.append(f'P8: manifest git_head {built}, head at check {now}, same_head {now == built}, product_changed_since_manifest {changed}')
    lines.append(f'P8: render scope pathspecs (dashboard except its tests and {L.REGISTRY_REL}; {L.PKG_REL}; primary/{L.PROJECT_ID})')
    ok = ok and not changed
    # Decision D-S9-3: the registry file is not hashed as a whole. The PRINT_BOOKS line of this book must equal the line
    # recorded in the manifest (a manifest written before this rule has no such line: then the line at the baseline commit of the table).
    current = L.registry_line(open(REGISTRY_FILE, encoding='utf-8').read())
    recorded = re.search(r'^registry_line (.+)$', text, re.M)
    if recorded:
        want, label = recorded.group(1).strip(), 'the manifest'
    elif L.B['registry_baseline']:
        shown = subprocess.run(['git', '-C', L.REPO, 'show', f'{L.B["registry_baseline"]}:{L.REGISTRY_REL}'], capture_output=True, text=True).stdout
        want, label = L.registry_line(shown), f'commit {L.B["registry_baseline"][:8]}'
    else:
        want, label = '', 'nothing (the manifest holds no registry_line)'
    same_line = bool(current) and current == want
    lines.append(f'P8: registry line of {L.KEY} equals the line of {label} {same_line}')
    ok = ok and same_line
    values = manifest_values()
    matched, wrong = 0, []
    targets = manifest_targets()
    for kind, name, path in targets:
        want = values.get((kind, name))
        good = bool(want) and want == sha(path)
        matched += 1 if good else 0
        if not good:
            wrong.append(f'{kind} {name}')
    lines.append(f'P8: manifest digests matched {matched} of {len(targets)}; entries in the manifest {len(values)}')
    if wrong:
        lines.append(f'P8: mismatch {"; ".join(wrong[:8])}')
    ok = ok and not wrong and len(values) >= len(targets)
    status = subprocess.run(['git', '-C', L.REPO, 'status', '--porcelain', '--', *SCOPE], capture_output=True, text=True).stdout.splitlines()
    dirty = [line for line in status if not line.startswith('??')]
    lines.append(f'P8: tracked files edited in the render scope {len(dirty)}')
    return ok and not dirty, lines


def check_p9():
    """P9: the printer file exists at the delivery path, equals the manifest, and no other interior file of the book sits in the print folder."""
    lines = []
    root = os.path.expanduser('~/Desktop/print-ready')
    exists = os.path.isfile(L.DELIV)
    name_ok = os.path.basename(L.DELIV) == f'Primary-Advantage-{L.NAME_HYPHEN}_PDFX-1a.pdf'
    values = manifest_values() if os.path.isfile(MANIFEST) else {}
    same = exists and values.get(('delivered', 'book')) == sha(L.DELIV)
    others = []
    for folder, dirs, names in os.walk(root):
        # The working folder of this phase holds the Chrome book and the teacher lesson PDFs; the
        # proof folders of S5 hold the proof PDFs. Neither is a printer interior file.
        dirs[:] = [d for d in dirs if os.path.join(folder, d) != os.path.dirname(L.F) and os.path.join(folder, d) != os.path.join(root, 'primary-v2-look')]
        for n in names:
            low = n.lower()
            if (n.startswith(f'Primary-Advantage-{L.NAME_HYPHEN}_') or low.startswith(L.KEY) or low.startswith(L.KEY.replace('-', ''))) and 'cover' not in low and os.path.join(folder, n) != L.DELIV:
                others.append(os.path.join(folder, n))
    lines.append(f'P9: delivered file exists {exists}, file name exact {name_ok}, digest equals manifest {same}, other {L.NAME} interior files in the print folder {len(others)}')
    for item in others:
        lines.append(f'P9: other file {item}')
    return exists and name_ok and same and not others, lines


def check_p10():
    """P10: every book header reads the book name and level, and the PDF title reads the book name."""
    html = open(os.path.join(L.F, L.BOOK_HTML[1]), encoding='utf-8').read()
    found = re.findall(r'<div class="workbook-title">([^<]*)</div>', html)
    want = f'Primary Advantage • {SERIES} • {LEVEL}'
    exact = [item for item in found if item.strip() == want]
    doubled = 'Primary Advantage • Primary Advantage' in html
    doubled_name = f'{SERIES} {L.LEVEL_NUMBER}' in html
    title_want = f'Primary Advantage Workbook - {SERIES}'
    titles = []
    for pdf in (L.BOOK, L.DELIV):
        match = re.search(r'^Title:\s+(.+)$', S5.pdfinfo(pdf), re.M)
        titles.append(bool(match) and match.group(1).strip() == title_want)
    label = 'name_' + re.sub(r'[ .]', '_', f'{SERIES} {L.LEVEL_NUMBER}') + '_present'
    lines = [f'P10 book: workbook_title_divs {len(found)}, exact {len(exact)}, product_name_doubled {doubled}, {label} {doubled_name}, pdf_title_has_book book={titles[0]} delivered={titles[1]}']
    # The chips (decision D-S9-2): the first page of each lesson prints `Level <raLevel>` and `CEFR <cefrLevel>`.
    # The Level chip is the app label `Level ` + the package meta.raLevel (dashboard/lib/lesson-package/build.ts line 109), so a
    # book 6.1 prints `Level 6`. The book name keeps the dotted level number: the title page and the header strip check it above.
    # The CEFR chip keeps its sign. The packages are read through the Thai-filtered copies.
    data = book()
    cefr_re = re.compile(re.escape(f'CEFR {L.CEFR}') + r'(?![\w.+\-])')
    chips = 0
    for number in range(1, L.LESSON_COUNT + 1):
        level = (filtered(number).get('meta') or {}).get('raLevel')
        level_re = re.compile(re.escape(f'Level {level}') + r'(?![\w.])')
        first = data['flat'][data['ranges'][number][0] - 1] if number in data['ranges'] else ''
        chips += 1 if level is not None and level_re.search(first) and cefr_re.search(first) else 0
    lines.append(f'P10 chips: lesson start pages with "Level <raLevel of the package>" and "CEFR {L.CEFR}" {chips} of {L.LESSON_COUNT}')
    return len(found) >= 14 and len(exact) == len(found) and not doubled and not doubled_name and all(titles) and chips == L.LESSON_COUNT, lines


def lesson_html_segments():
    """The local book HTML split at the 14 lesson headers: the head part and one part for each lesson."""
    html = open(os.path.join(L.F, L.BOOK_HTML[2]), encoding='utf-8').read()
    marks = [m.start() for m in re.finditer(r'class="lesson-header"', html)]
    parts = [html[:marks[0]]] + [html[marks[i]:(marks[i + 1] if i + 1 < len(marks) else len(html))] for i in range(len(marks))]
    return parts


def check_p11():
    """P11: in each lesson, the package pictures are in the HTML sources and in the PDF."""
    lines, ok = [], True
    parts = lesson_html_segments()
    lines.append(f'P11 book: lesson header marks {len(parts) - 1}')
    ok = ok and len(parts) - 1 == 14
    for number in range(1, 15):
        want = len(filtered(number).get('images') or [])
        segment = parts[number] if number < len(parts) else ''
        srcs = re.findall(r'<img[^>]+src="(file://[^"]+)"', segment)
        missing = [s for s in srcs if not os.path.isfile(s[len('file://'):])]
        pdf_count = len(lesson_images(number))
        lines.append(f'P11 lesson {number}: package_pictures {want}, html_file_pictures {len(srcs)}, pdf_images {pdf_count}, missing_srcs {len(missing)}')
        ok = ok and want > 0 and len(srcs) >= want and pdf_count >= want and not missing
    return ok, lines


def check_p12():
    """P12: in each lesson, every picture caption prints on the page of its picture."""
    lines, ok = [], True
    data = book()
    for number in range(1, 15):
        a, b = data['ranges'][number]
        captions = [image.get('caption') or '' for image in (filtered(number).get('images') or [])]
        pictures = [row[0] for row in lesson_images(number)]
        pairs = 0
        for index, caption in enumerate(captions):
            want = re.sub(r'\s+', ' ', caption).strip()
            found = [page for page in range(a, b + 1) if want and want in data['flat'][page - 1]]
            picture = pictures[index] if index < len(pictures) else 0
            pairs += 1 if picture > 0 and picture in found else 0
        counts = len(captions) > 0 and len(captions) == len(pictures)
        lines.append(f'P12 lesson {number}: captions {len(captions)}, pictures {len(pictures)}, captions_on_picture_page {pairs}, counts_match {counts}')
        ok = ok and counts and pairs == len(captions)
    return ok, lines


def check_p13():
    """P13: every image of the book keeps its aspect ratio (x ppi and y ppi within 2 percent)."""
    off, details = 0, []
    rows = book()['images']
    for page, _w, _h, x_ppi, y_ppi in rows:
        high = max(x_ppi, y_ppi)
        delta = abs(x_ppi - y_ppi) / high if high else 1.0
        if delta > 0.02:
            off += 1
            details.append(f'P13 book: page {page} x_ppi {x_ppi:g} y_ppi {y_ppi:g} ratio_delta {delta:.4f} within_2pct False')
    lines = [f'P13 book: images {len(rows)}, ratio_off {off}'] + details[:10]
    return len(rows) > 0 and off == 0, lines


def check_p14():
    """P14: the hero of each lesson prints at 84.8 mm within 1 mm."""
    lines, ok = [], True
    for number in range(1, 15):
        rows = lesson_images(number)
        page, width_px, _h, x_ppi, _y = rows[0] if rows else (0, 0, 0, 0, 0)
        width_mm = width_px / x_ppi * 25.4 if x_ppi else 0
        good = abs(width_mm - 84.8) <= 1.0
        lines.append(f'P14 lesson {number}: hero page {page} width_px {width_px:g} x_ppi {x_ppi:g} width_mm {width_mm:.2f} within_1mm {good}')
        ok = ok and good
    return ok, lines


def check_p15():
    """P15: no step header of the book sits within 3 mm of the element above it (300 dpi pixel column)."""
    data = book()
    folder = os.path.join(TMP, 's6-p15')
    os.makedirs(folder, exist_ok=True)
    gaps = []
    for number, (a, b) in data['ranges'].items():
        for page in range(a, b + 1):
            boxes = S5.page_title_boxes(L.BOOK, page)
            if not boxes:
                continue
            prefix = os.path.join(folder, f'p15-{page}')
            subprocess.run(['pdftoppm', '-r', str(S5.P15_DPI), '-f', str(page), '-l', str(page), '-png', '-singlefile', L.BOOK, prefix], check=True)
            image = Image.open(prefix + '.png').convert('RGB')
            for top, left, right, index in boxes:
                gap = S5.pixel_gap_mm(image, top, left, right)
                if gap is not None:
                    gaps.append((gap, page, index, number))
            os.remove(prefix + '.png')
    tight = [row for row in gaps if row[0] < S5.P15_MIN_MM]
    smallest = min((row[0] for row in gaps), default=0)
    lines = [f'P15 book: headers {len(gaps)}, below_{S5.P15_MIN_MM:g}mm {len(tight)}, method pixel_{S5.P15_DPI}dpi, min_mm {smallest:.2f}']
    for gap, page, index, number in tight[:10]:
        lines.append(f'P15 book: page {page} lesson {number} step {index} gap_mm {gap:.2f}')
    return len(gaps) > 0 and not tight, lines


def check_p16():
    """P16: no text of the book prints under 8 pt minus 0.05, and no italic face prints (counts only)."""
    sizes = S5.p16_span_sizes(L.BOOK)
    under = sum(1 for size in sizes if size < S5.P16_MIN_PT - S5.P16_TOL_PT)
    smallest = min(sizes) if sizes else 0.0
    italic = [row[0] for row in fonts_of(L.BOOK) if re.search(r'italic|oblique', row[0], re.I)]
    lines = [f'P16 book: text spans {len(sizes)}, spans_under_8pt {under}, smallest_size_pt {smallest:.2f}, italic_fonts {len(italic)}']
    lines += [f'P16 book: italic face {name}' for name in italic]
    return len(sizes) > 0 and under == 0 and not italic, lines


def check_p17():
    """P17: in each lesson, the step 3 header shares its page with the hero picture or paragraph 1."""
    lines, ok = [], True
    data = book()
    for number, (a, b) in data['ranges'].items():
        pages = [p for p in range(a, b + 1) if 'First Reading' in data['flat'][p - 1]]
        rows = lesson_images(number)
        hero = rows[0][0] if rows else 0
        start = paragraph_start_n(number)
        with_start = [p for p in pages if start and start in data['flat'][p - 1]]
        same = len(pages) == 1 and (pages[0] == hero or pages[0] in with_start)
        lines.append(f'P17 lesson {number}: step3_page {pages[0] if len(pages) == 1 else ",".join(map(str, pages)) or "absent"}, hero_page {hero}, same_page {same}')
        ok = ok and same
    return ok, lines


def check_p18():
    """P18: in each lesson, the step 11 header shares its page with the first lines of its writing box."""
    lines, ok = [], True
    data = book()
    for number, (a, b) in data['ranges'].items():
        headers = [p for p in range(a, b + 1) if 'Guided Writing' in data['flat'][p - 1]]
        boxes = [p for p in range(a, b + 1) if 'Step-by-step Paragraph' in data['flat'][p - 1]]
        same = len(headers) == 1 and len(boxes) >= 1 and headers[0] == boxes[0]
        chars = len(data['flat'][headers[0] - 1]) if len(headers) == 1 else 0
        lines.append(f'P18 lesson {number}: step11_page {headers[0] if len(headers) == 1 else ",".join(map(str, headers)) or "absent"}, box_page {boxes[0] if boxes else "absent"}, same_page {same}, page_chars {chars}, more_than_header {chars > 100}')
        ok = ok and same and chars > 100
    return ok, lines


def check_p19():
    """P19: in each lesson, the self-assessment strip stays with its score box, never with the next step."""
    lines, ok = [], True
    data = book()
    for number, (a, b) in data['ranges'].items():
        scores = [p for p in range(a, b + 1) if 'MY SCORE' in data['flat'][p - 1]]
        strips = [p for p in range(a, b + 1) if 'Excellent' in data['flat'][p - 1] and 'Review needed' in data['flat'][p - 1]]
        nexts = [p for p in range(a, b + 1) if 'Short Answer' in data['flat'][p - 1]]
        same = len(scores) >= 1 and len(strips) == 1 and strips[0] in scores
        apart = len(strips) == 1 and strips[0] not in nexts
        lines.append(f'P19 lesson {number}: score_page {",".join(map(str, scores)) or "absent"}, strip_page {",".join(map(str, strips)) or "absent"}, next_step_page {",".join(map(str, nexts)) or "absent"}, same_page {same}, strip_with_next {not apart}')
        ok = ok and same and apart
    return ok, lines


def check_p20():
    """P20: in each lesson, article paragraph 1 starts on the hero page, at the start of the article body.

    The first 12 whole tokens of paragraph 1 (the line-end hyphen join is applied to the source first) are the key.
    The key must occur exactly once in the pages of the whole lesson (the running header and the footer, the
    `Page n` line and every line after it, are not read; tokens are compared whole, no substring). That one
    place must be on the hero page, directly after the anchor `save this sentence 1` (the last line of the
    marking key and the paragraph number). A copy of the key in a caption, in paragraph 2, in a footer, or on
    another page makes the count two or moves the place, so the check fails.
    """
    lines, ok = [], True
    data = book()
    for number, (a, b) in data['ranges'].items():
        rows = lesson_images(number)
        hero = rows[0][0] if rows else 0
        wanted = article_start_tokens(number)
        found = []
        for page in range(a, b + 1):
            tokens = page_body_tokens(data['texts'][page - 1])
            found += [(page, i, tokens[i - len(ARTICLE_ANCHOR):i] == ARTICLE_ANCHOR) for i in sequence_starts(tokens, wanted)]
        with_start = [page for page, _, _ in found]
        same = hero > 0 and len(wanted) > 0 and len(found) == 1 and found[0][0] == hero and found[0][2]
        lines.append(f'P20 lesson {number}: hero_page {hero}, paragraph1_page {",".join(map(str, with_start)) or "absent"}, same_page {same}')
        ok = ok and same
    return ok, lines


TOC_ENTRY = re.compile(r'^\s*Lesson (\d+):.*?\s(\d{1,3})\s*$')


def layout_pages(pdf):
    """The text of every page of a PDF, as one list (page 1 is index 0), with the layout kept."""
    out = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout
    pages = S5.page_count(pdf)
    return out.split('\f')[:pages]


def toc_reading(pdf, label):
    """The table of contents of one PDF: the tracker page, the ToC pages, the entries, and the lesson start pages.

    The table of contents pages run from page 2 to the page before the tracker page. Each entry is
    a line of the `pdftotext -layout` text that starts with `Lesson n:` and ends with a page number.
    The pass needs a tracker page, at least one ToC page, the entry numbers 1 to 14 once each in
    order, and every printed page number equal to the start page of that lesson in the same PDF.
    """
    texts = L.page_texts(pdf)
    layout = layout_pages(pdf)
    tracker = next((page for page, text in enumerate(texts, 1)
                    if next((ln for ln in text.splitlines() if ln.strip()), '').strip() == 'My Reading Journey'), 0)
    toc_pages = list(range(2, tracker)) if tracker else []
    entries = []
    per_page = []
    for page in toc_pages:
        count = 0
        for line in layout[page - 1].splitlines():
            match = TOC_ENTRY.match(line)
            if match:
                entries.append((int(match.group(1)), int(match.group(2))))
                count += 1
        per_page.append(count)
    starts = {number: a for number, (a, b) in L.lesson_ranges(texts).items()}
    numbers = [number for number, _ in entries]
    wanted = list(range(1, L.LESSON_COUNT + 1))
    matched = sum(1 for number, target in entries if starts.get(number) == target)
    ok = bool(tracker) and bool(toc_pages) and numbers == wanted and matched == L.LESSON_COUNT
    line = (f'P21 {label}: toc_pages {toc_pages}, tracker_page {tracker}, toc_entries {len(entries)} of {L.LESSON_COUNT}, '
            f'entries_per_toc_page {per_page}, target_equals_start_page {matched} of {L.LESSON_COUNT}, '
            f'lesson_starts_found {len(starts)}')
    return ok, line


def check_p21():
    """P21: the table of contents prints one line per lesson, and each line prints the start page of that lesson."""
    lines = []
    ok = True
    for label, pdf in (('book', L.BOOK), ('delivered', L.DELIV)):
        one, line = toc_reading(pdf, label)
        lines.append(line)
        ok = ok and one
    return ok, lines


CHECKS = {f'P{i}': globals()[f'check_p{i}'] for i in range(1, 22)}


def result_path(name):
    """The result file of one check."""
    return os.path.join(RESULTS, f'check-{name}-s6.txt')


def assemble():
    """Writes the check record with the exit code of every check."""
    lines = ['S6 proof checks at book scale (the S5 checks P1 to P21)', f'book {L.BOOK}', f'delivered {L.DELIV}', '']
    failures = 0
    for name in sorted(CHECKS, key=lambda item: int(item[1:])):
        path = result_path(name)
        if not os.path.isfile(path):
            lines.append(f'{name}: exit MISSING (the check did not run)')
            failures += 1
            continue
        body = open(path, encoding='utf-8').read().splitlines()
        code = next((line.split()[-1] for line in body if line.startswith('exit ')), '?')
        failures += 0 if code == '0' else 1
        lines.append(f'{name}: exit {code}')
        lines.extend(f'  {line}' for line in body if not line.startswith('exit '))
    lines += ['', f'checks run {len(CHECKS)}, failures {failures}', 'RESULT: PASS' if failures == 0 else 'RESULT: FAIL']
    with open(os.path.join(RESULTS, 'checks-s6.txt'), 'w', encoding='utf-8') as handle:
        handle.write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    return 1 if failures else 0


def step_starts(rows, offset):
    """The page of each step start, counted from the first page of the part."""
    starts = {}
    for row in rows:
        page = row['page'] - offset
        begun = ([row['primary']] if row['primary'] and not row['continued'] else []) + list(row['others'])
        for step in begun:
            starts.setdefault(step, page)
    return starts


def name_pages(texts_part):
    """The page of the first occurrence of each of the 13 step names, counted from the first page of the part (0 when absent)."""
    flat_pages = [re.sub(r'\s+', '', t) for t in texts_part]
    found = {}
    for step in sorted(STEPS):
        key = re.sub(r'\s+', '', STEPS[step][0])
        hits = [i + 1 for i, t in enumerate(flat_pages) if key in t]
        found[step] = hits[0] if hits else 0
    return found


def v09_map_only():
    """S9-V09 for a book with no S5 proof: the page map of 14 lessons and 13 steps, and the order rule of P3."""
    data = book()
    lines = [f'book pages {S5.page_count(L.BOOK)}; no S5 proof exists for {L.NAME}; the page map is the baseline of the book (no absolute page number is pinned)']
    table = ['lesson\tpages\t' + '\t'.join(f'{STEPS[step][0]}' for step in sorted(STEPS))]
    ok = len(data['ranges']) == L.LESSON_COUNT
    bad = []
    for number in range(1, L.LESSON_COUNT + 1):
        if number not in data['ranges']:
            bad.append(f'lesson {number} absent')
            continue
        a, b = data['ranges'][number]
        found = name_pages(data['texts'][a - 1:b])
        pages = [found[step] for step in sorted(STEPS)]
        in_order = all(pages) and all(pages[i] <= pages[i + 1] for i in range(len(pages) - 1))
        if not in_order:
            bad.append(f'lesson {number} steps out of order or missing {pages}')
        table.append(f'{number}\t{b - a + 1}\t' + '\t'.join(str(page) for page in pages))
    ok = ok and not bad
    lines += ['step start page of each lesson, counted from the first page of the lesson (the step names in S4.1 order):'] + table
    lines.append(f'steps in S4.1 order and all 13 found in {L.LESSON_COUNT - len(bad)} of {L.LESSON_COUNT} lessons')
    lines += [f'FAIL {item}' for item in bad]
    lines.append('RESULT: PASS' if ok else 'RESULT: FAIL')
    path = os.path.join(L.RUNS, os.path.basename(L.MANIFEST).replace('-manifest.txt', '') + '-page-map.tsv')
    open(path, 'w', encoding='utf-8').write('\n'.join(table) + '\n')
    open(os.path.join(RESULTS, 'v09.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    print('page map table: ' + path)
    return 0 if ok else 1


def v09():
    """S6-V09: the page map of the book, and the proof lesson against the S5 proof page map (a book with no proof gets its own map)."""
    if not L.PROOF:
        return v09_map_only()
    data = book()
    pl = L.PROOF_LESSON
    a, b = data['ranges'][pl]
    proof_texts = L.page_texts(L.PROOF)
    proof_ranges = {1: (1, len(proof_texts))}
    proof_rows = L.step_rows(L.PROOF, proof_texts, proof_ranges)
    book_rows = data['rows'][a - 1:b]

    def fmt(row, base):
        begun = ([row['primary']] if row['primary'] and not row['continued'] else []) + list(row['others'])
        return f"{row['page'] - base}\tstarts {' '.join(map(str, begun)) or '-'}\tcontinues {row['continued'] or '-'}\ttranslation {row['translation']}"

    lines = [f'book pages {S5.page_count(L.BOOK)}; lesson {pl} part pages {a}-{b} ({b - a + 1} pages); proof pages {len(proof_texts)}',
             f'BOOK map of lesson {pl} (page counted from the first page of lesson {pl})']
    lines += [fmt(row, a - 1) for row in book_rows]
    lines.append(f'PROOF map ({os.path.basename(L.PROOF)})')
    lines += [fmt(row, 0) for row in proof_rows]
    diff = []
    for index in range(max(len(book_rows), len(proof_rows))):
        left = fmt(book_rows[index], a - 1) if index < len(book_rows) else 'missing'
        right = fmt(proof_rows[index], 0) if index < len(proof_rows) else 'missing'
        if left != right:
            diff.append(f'page {index + 1}: book [{left.split(chr(9), 1)[1] if chr(9) in left else left}] proof [{right.split(chr(9), 1)[1] if chr(9) in right else right}]')
    lines.append(f'DIFFERENCE pages {len(diff)}')
    lines += diff
    book_starts = step_starts(book_rows, a - 1)
    proof_starts = step_starts(proof_rows, 0)
    same_steps = book_starts == proof_starts and len(book_starts) == 13
    lines.append(f'step start pages book {sorted(book_starts.items())}')
    lines.append(f'step start pages proof {sorted(proof_starts.items())}')
    # The row heuristic of the S5 driver misses the headers of steps 3, 10, and 12 on both sides (its line
    # join rounds the y of the step number and the name apart). The name map below finds all 13 steps:
    # the page of the first occurrence of each of the 13 names, counted from the first page of the part.
    book_names = name_pages(data['texts'][a - 1:b])
    proof_names = name_pages(proof_texts)
    lines.append(f'name map book  (step: page from the first page of lesson {pl}) ' + ' '.join(f'{k}:{v}' for k, v in book_names.items()))
    lines.append('name map proof (step: page from the first page of the proof)  ' + ' '.join(f'{k}:{v}' for k, v in proof_names.items()))
    name_same = book_names == proof_names and all(v > 0 for v in book_names.values()) and len(book_names) == 13
    lines.append(f'name map: steps found {sum(1 for v in book_names.values() if v)} of 13, same_start_pages {name_same}')
    same_steps = name_same and book_starts == proof_starts
    only_first = all(d.startswith('page 1:') for d in diff)
    count_same = (b - a + 1) == len(proof_texts)
    lines.append(f'row map: steps found {len(book_starts)}, row maps equal {book_starts == proof_starts}; gate: 13 steps on the same pages {same_steps}, page_count_same {count_same}, difference_only_on_page_1 {only_first}')
    lines.append('full book page map: ' + os.path.join(L.LOOK, 'page-map.tsv'))
    ok = same_steps and count_same and only_first
    lines.append('RESULT: PASS' if ok else 'RESULT: FAIL')
    path = os.path.join(RESULTS, 'v09.txt')
    open(path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    return 0 if ok else 1


def qr():
    """S6-V11: rasterize the article-QR page of lessons 1, 8, and 14 at 300 dpi and decode with jsqr."""
    data = book()
    project = sorted(f for f in os.listdir(L.PROJECT) if f.endswith('_workbook.json'))
    lines, ok = [], True
    folder = os.path.join(TMP, 's6-qr')
    os.makedirs(folder, exist_ok=True)
    for number in (1, 8, 14):
        lesson = json.load(open(os.path.join(L.PROJECT, project[number - 1]), encoding='utf-8'))
        want = lesson.get('article_url')
        a, b = data['ranges'][number]
        page = next((p for p in range(a, b + 1) if 'SCAN TO READ IN THE APP' in data['flat'][p - 1]), 0)
        for tag, pdf in (('delivered', L.DELIV), ('book', L.BOOK)):
            prefix = os.path.join(folder, f'q{number}-{tag}')
            subprocess.run(['pdftoppm', '-r', '300', '-f', str(page), '-l', str(page), '-png', '-singlefile', pdf, prefix], check=True)
            image = Image.open(prefix + '.png').convert('RGBA')
            raw = prefix + '.rgba'
            open(raw, 'wb').write(image.tobytes())
            out = subprocess.run(['node', os.path.join(L.P, 'decode-qr.js'), raw, str(image.width), str(image.height)], capture_output=True, text=True)
            payload = out.stdout.strip().splitlines()
            good = len(payload) >= 1 and all(item == want for item in payload) and want == f'https://primary.reading-advantage.com/b/{L.QR_KEY}/{number}'
            ok = ok and good
            lines.append(f'QR lesson {number} {tag}: book page {page}, raster 300 dpi {image.width}x{image.height}, decoded {len(payload)}, payload {payload[0] if payload else "none"}, article_url {want}, equal {good}')
            os.remove(prefix + '.png')
            os.remove(raw)
    lines.append(f'QR scans: 3 lessons x 2 files; ok {ok}')
    lines.append('RESULT: PASS' if ok else 'RESULT: FAIL')
    open(os.path.join(RESULTS, 'v11.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    return 0 if ok else 1


OLD_ORPHANS = L.B['orphans']


def v15():
    """S6-V15: the fix-round book checks (step 3 header page, hero page, preface sections, keep containers, page count)."""
    lines, ok = [], True
    data = book()
    lines.append(f'book pages {len(data["texts"])} (recorded, not pinned' + (f'; the earlier book held {L.B["earlier_pages"]})' if L.B.get('earlier_pages') else ')'))
    lines.append('step 3 header page, hero page, and paragraph 1 page for every lesson')
    for number, (a, b) in data['ranges'].items():
        pages = [p for p in range(a, b + 1) if 'First Reading' in data['flat'][p - 1]]
        rows = lesson_images(number)
        hero = rows[0][0] if rows else 0
        start = paragraph_start_n(number)
        para = [p for p in range(a, b + 1) if start and start in data['flat'][p - 1]]
        para_page = para[0] if para else 0
        shared = len(pages) == 1 and (pages[0] == hero or pages[0] == para_page)
        former = f', former orphan page {OLD_ORPHANS[number]}' if number in OLD_ORPHANS else ''
        lines.append(f'V15 lesson {number}: pages {a}-{b}, step3_page {",".join(map(str, pages)) or "absent"}, hero_page {hero}, paragraph1_page {para_page}, header_shares_page {shared}{former}')
        ok = ok and shared
    if OLD_ORPHANS:
        lines.append('former orphan lessons: ' + '; '.join(f'lesson {n}: old step 3 page {old}' for n, old in OLD_ORPHANS.items()))
    for name in L.BOOK_HTML:
        html = open(os.path.join(L.F, name), encoding='utf-8').read()
        prefaces = len(re.findall(r'<div class="section-preface"', html))
        keeps = len(re.findall(r'<div class="chibi-step3-keep">', html))
        lines.append(f'V15 {name}: section_preface_divs {prefaces}, keep_containers {keeps}')
        ok = ok and prefaces == 0 and keeps == 14
    parts = lesson_html_segments()
    per_lesson = [len(re.findall(r'<div class="chibi-step3-keep">', part)) for part in parts[1:]]
    lines.append(f'V15 keep containers per lesson (local HTML): {per_lesson}; lesson count {len(per_lesson)}; head part {len(re.findall(r"chibi-step3-keep", parts[0]))} (the CSS rule text)')
    ok = ok and len(per_lesson) == 14 and all(n == 1 for n in per_lesson)
    lines.append('RESULT: PASS' if ok else 'RESULT: FAIL')
    print('\n'.join(lines))
    return 0 if ok else 1


def main(argv):
    """Runs one check, the assembly, or one of the gate modes."""
    parser = argparse.ArgumentParser()
    parser.add_argument('--v15', action='store_true')
    parser.add_argument('--check', choices=sorted(CHECKS))
    parser.add_argument('--assemble', action='store_true')
    parser.add_argument('--v09', action='store_true')
    parser.add_argument('--qr', action='store_true')
    args = parser.parse_args(argv)
    if args.v15:
        return v15()
    if args.assemble:
        return assemble()
    if args.v09:
        return v09()
    if args.qr:
        return qr()
    ok, lines = CHECKS[args.check]()
    code = 0 if ok else 1
    with open(result_path(args.check), 'w', encoding='utf-8') as handle:
        handle.write('\n'.join(lines) + '\n')
        handle.write(f'exit {code}\n')
    print('\n'.join(lines))
    print(f'exit {code}')
    return code


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
