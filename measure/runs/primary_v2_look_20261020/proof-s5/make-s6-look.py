"""The S6 look inputs (track primary_v2_look_20261020, Phase S6).

It rasterizes every page of the delivered book at 80 dpi, writes the page index and the page
maps, and builds the contact sheets (32 pages per sheet). It prints counts and file names
only. It opens no page image.

Usage: python3 -I -B make-s6-look.py
"""

import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402

S5 = L.S5
DPI = 80
THUMB_W, THUMB_H = 330, 449
COLS, ROWS_PER_SHEET = 8, 4
CAP_H = 56
GAP = 14


def main():
    """Writes the tiles, the index, the page maps, and the contact sheets."""
    # The page data comes from the Chrome book PDF (its text layer keeps the Thai tone marks and
    # the word spacing); the tiles come from the delivered PDF/X file, the file that goes to print.
    # Check P4 proves that both files hold the same English text on every page.
    texts = L.page_texts(L.BOOK)
    ranges = L.lesson_ranges(texts)
    sections = L.section_of(texts, ranges)
    rows = L.step_rows(L.BOOK, texts, ranges)
    pages = len(texts)
    os.makedirs(os.path.join(L.LOOK, 'pages'), exist_ok=True)
    os.makedirs(os.path.join(L.LOOK, 'sheets'), exist_ok=True)
    subprocess.run(['pdftoppm', '-r', str(DPI), '-png', L.DELIV, os.path.join(L.LOOK, 'pages', 'page')], check=True)
    names = sorted(os.listdir(os.path.join(L.LOOK, 'pages')))
    # pdftoppm writes page-001.png for a book of 100 to 999 pages; normalize to page-NNN.png.
    tiles = {}
    for name in names:
        number = int(name.split('-')[1].split('.')[0])
        tiles[number] = name
    index = []
    lesson_of = {}
    for number, (a, b) in ranges.items():
        for page in range(a, b + 1):
            lesson_of[page] = number
    for row in rows:
        page = row['page']
        step = row['primary']
        label = f'book page {page}'
        if lesson_of.get(page):
            label += f' - lesson {lesson_of[page]}'
        else:
            label += f' - {sections[page - 1]}'
        if row['translation']:
            label += ' - Thai article translation'
        else:
            starts = ([step] if step and not row['continued'] else []) + list(row['others'])
            if starts:
                label += ' - starts ' + '; '.join(f'step {n}: {S5.STEPS[n][0]}' for n in starts)
            if row['continued']:
                label += f' - continues step {row["continued"]}: {S5.STEPS[row["continued"]][0]}'
        index.append({
            'page': page, 'lesson': lesson_of.get(page, 0), 'section': sections[page - 1],
            'primary_step': step, 'also_starts': row['others'], 'continued_step': row['continued'],
            'translation': row['translation'], 'tile': f'pages/{tiles.get(page, "")}', 'label': label,
        })
    with open(os.path.join(L.LOOK, 'page-index.json'), 'w', encoding='utf-8') as handle:
        json.dump({'book': L.DELIV, 'pages': pages, 'dpi': DPI, 'lesson_ranges': {str(k): v for k, v in ranges.items()}, 'index': index}, handle, indent=1)
    with open(os.path.join(L.LOOK, 'page-index.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('page\tlesson\tsection\tprimary_step\talso_starts\tcontinued_step\ttranslation\ttile\tlabel\n')
        for item in index:
            handle.write('\t'.join([
                str(item['page']), str(item['lesson']), item['section'], str(item['primary_step']),
                ' '.join(str(n) for n in item['also_starts']) or '-', str(item['continued_step']) or '-',
                str(item['translation']), item['tile'], item['label']]) + '\n')
    # The page map: the step that starts on each page.
    with open(os.path.join(L.LOOK, 'page-map.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('page\tlesson\tstarts\tcontinues\n')
        for item in index:
            starts = ([item['primary_step']] if item['primary_step'] and not item['continued_step'] else []) + item['also_starts']
            handle.write(f"{item['page']}\t{item['lesson']}\t{' '.join(str(n) for n in starts) or '-'}\t{item['continued_step'] or '-'}\n")
    # The contact sheets.
    font = ImageFont.truetype(os.path.join(L.REPO, 'dashboard/assets/print-fonts/andika-bold.ttf'), 20)
    per_sheet = COLS * ROWS_PER_SHEET
    sheets = []
    for first in range(1, pages + 1, per_sheet):
        last = min(first + per_sheet - 1, pages)
        width = GAP + COLS * (THUMB_W + GAP)
        height = GAP + ROWS_PER_SHEET * (THUMB_H + CAP_H + GAP)
        sheet = Image.new('RGB', (width, height), (235, 235, 235))
        draw = ImageDraw.Draw(sheet)
        for page in range(first, last + 1):
            cell = page - first
            x = GAP + (cell % COLS) * (THUMB_W + GAP)
            y = GAP + (cell // COLS) * (THUMB_H + CAP_H + GAP)
            with Image.open(os.path.join(L.LOOK, 'pages', tiles[page])) as image:
                image = image.convert('RGB').resize((THUMB_W, THUMB_H), Image.LANCZOS)
                sheet.paste(image, (x, y))
            item = index[page - 1]
            caption = f"p{page} {item['section']}"
            second = ''
            if item['translation']:
                second = 'Thai translation'
            elif item['continued_step']:
                second = f"cont. step {item['continued_step']}"
            starts = ([item['primary_step']] if item['primary_step'] and not item['continued_step'] else []) + item['also_starts']
            if starts:
                second = ('starts ' + ','.join(str(n) for n in starts)) + (f", {second}" if second else '')
            draw.text((x, y + THUMB_H + 4), caption, fill=(0, 0, 0), font=font)
            draw.text((x, y + THUMB_H + 28), second, fill=(0, 0, 0), font=font)
        path = os.path.join(L.LOOK, 'sheets', f'sheet-{len(sheets) + 1:02d}-p{first:03d}-p{last:03d}.jpg')
        sheet.save(path, quality=85)
        sheets.append((path, first, last))
    with open(os.path.join(L.LOOK, 'sheets', 'sheets.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('sheet\tfirst_page\tlast_page\n')
        for path, first, last in sheets:
            handle.write(f'{os.path.basename(path)}\t{first}\t{last}\n')
    print(f'look inputs: pages {pages}, tiles {len(tiles)}, sheets {len(sheets)}, lessons {len(ranges)}')
    print('lesson ranges ' + ', '.join(f'{k}:{a}-{b}' for k, (a, b) in ranges.items()))
    return 0


if __name__ == '__main__':
    sys.exit(main())
