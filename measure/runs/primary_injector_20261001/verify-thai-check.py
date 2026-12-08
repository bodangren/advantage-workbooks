#!/usr/bin/env python3
"""Verify a Thai-check page against the package files (Phase 6, strategy section 7.1).

Standard library only. Run with `python3 -I`. This script shares no code with
the generator (`dashboard/lib/thai-check/render.ts`). It prints labeled
integers and file names only. It never prints package text, so its output
holds 0 Thai characters.

Usage:
  python3 -I verify-thai-check.py --page <html> --books <id,id,...> --root <content root> [--export <txt>]
Exit code: 0 when every check holds, 1 otherwise, 2 for a usage or read error.
"""
import argparse
import html
import json
import os
import re
import sys
from collections import Counter

THAI = re.compile(r'[\u0e00-\u0e7f]')
ROW = re.compile(
    r'<tr id="([^"]*)"><td class="id">([^<]*)</td><td><pre>(.*?)</pre></td><td><pre>(.*?)</pre></td></tr>',
    re.S,
)
ID_TOKEN = re.compile(r'\b[A-Z]\d+(?:\.\d+)?-[A-Z]+\d+-(?:T\d+|G\d+|SUM)\b')
EXTERNAL = re.compile(r'(?i)\b(?:src|href)\s*=|url\(|@import|@font-face|https?://')
MISSING_TEXT = '[MISSING: no Thai text]'


def prefix_of(book, stem):
    """Row id prefix: book code plus lesson code, for example Q5-L01."""
    code = book[0].upper() + book[book.index('-') + 1:]
    return code + '-' + stem.upper()


def expected_rows(root, books):
    """Return (rows, counts). A row is (id, english, thai)."""
    rows = []
    packages = sentences = glossary = summaries = 0
    for book in books:
        folder = os.path.join(root, book)
        entries = []
        for name in os.listdir(folder):
            if not name.endswith('.json') or name == 'tags.json':
                continue
            with open(os.path.join(folder, name), encoding='utf-8') as handle:
                data = json.load(handle)
            entries.append((data['meta']['number'], name[:-5], data))
        entries.sort(key=lambda entry: entry[0])
        for _number, stem, data in entries:
            packages += 1
            prefix = prefix_of(book, stem)
            text_paragraphs = data['text']['paragraphs']
            thai_paragraphs = data['thai']['paragraphs']
            if len(text_paragraphs) != len(thai_paragraphs):
                raise ValueError('paragraph count differs in %s/%s' % (book, stem))
            n = 0
            for pairs in thai_paragraphs:
                for pair in pairs:
                    n += 1
                    rows.append(('%s-T%d' % (prefix, n), pair['en'], pair['th']))
                    sentences += 1
            for k, item in enumerate(data['glossary'], 1):
                english = '%s (%s)\n%s\nExample: %s' % (
                    item['word'], item['pos'], item['definition'], item['example'])
                rows.append(('%s-G%d' % (prefix, k), english, item['thai']))
                glossary += 1
            rows.append(('%s-SUM' % prefix, data['text']['summary'], data['thai']['summary']))
            summaries += 1
    return rows, (packages, sentences, glossary, summaries)


def squash(value):
    return ' '.join(value.split())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--page', required=True)
    parser.add_argument('--books', required=True)
    parser.add_argument('--root', required=True)
    parser.add_argument('--export')
    args = parser.parse_args()
    books = [b for b in args.books.split(',') if b]

    with open(args.page, 'rb') as handle:
        raw = handle.read()
    bom = 1 if raw.startswith(b'\xef\xbb\xbf') else 0
    try:
        page = raw.decode('utf-8')
        valid = 1
    except UnicodeDecodeError:
        page = raw.decode('utf-8', errors='replace')
        valid = 0
    doctype_first = 1 if page.startswith('<!DOCTYPE html>') else 0

    try:
        expected, (packages, sentences, glossary, summaries) = expected_rows(args.root, books)
    except (OSError, ValueError, KeyError) as error:
        print('ERROR reading packages: %s' % type(error).__name__)
        return 2

    empty_books = []
    for book in books:
        folder = os.path.join(args.root, book)
        if not any(n.endswith('.json') and n != 'tags.json' for n in os.listdir(folder)):
            empty_books.append(book)
    if empty_books or not expected:
        print('ERROR no package files or no expected rows: empty_books=%d expected_rows=%d'
              % (len(empty_books), len(expected)))
        return 1

    found = []
    for match in ROW.finditer(page):
        row_id, cell_id, english, thai = match.groups()
        found.append((html.unescape(row_id), html.unescape(cell_id),
                      html.unescape(english), html.unescape(thai)))

    ids = [row[0] for row in found]
    counts = Counter(ids)
    duplicate_ids = sum(1 for count in counts.values() if count > 1)
    expected_ids = [row[0] for row in expected]
    expected_set = set(expected_ids)
    order_wrong = 0
    if duplicate_ids == 0:
        for index, row_id in enumerate(ids):
            if row_id in expected_set and (index >= len(expected_ids) or expected_ids[index] != row_id):
                order_wrong += 1

    match_id = match_en = match_th = mismatch = 0
    for index in range(max(len(expected), len(found))):
        if index >= len(expected) or index >= len(found):
            mismatch += 1
            continue
        want = expected[index]
        have = found[index]
        same_id = have[0] == want[0] and have[1] == want[0]
        same_en = have[2] == want[1]
        same_th = have[3] == want[2]
        match_id += same_id
        match_en += same_en
        match_th += same_th
        if not (same_id and same_en and same_th):
            mismatch += 1

    th_cells = len(found)
    th_with_thai = sum(1 for row in found if THAI.search(row[3]))
    en_with_thai = sum(1 for row in found if THAI.search(row[2]))
    id_with_thai = sum(1 for row in found if THAI.search(row[0]) or THAI.search(row[1]))
    missing_markers = sum(1 for row in found if MISSING_TEXT in row[3])

    external_refs = len(EXTERNAL.findall(page))
    script_tags = len(re.findall(r'(?i)<script\b', page))
    link_tags = len(re.findall(r'(?i)<link\b', page))
    img_tags = len(re.findall(r'(?i)<img\b', page))

    print('VERIFY page=%s books=%s' % (os.path.basename(args.page), ','.join(books)))
    print('EXPECTED packages=%d sentence_rows=%d glossary_rows=%d summary_rows=%d rows=%d'
          % (packages, sentences, glossary, summaries, len(expected)))
    print('FOUND rows=%d duplicate_ids=%d order_wrong=%d' % (len(found), duplicate_ids, order_wrong))
    print('MATCH id=%d en=%d th=%d mismatch=%d' % (match_id, match_en, match_th, mismatch))
    print('CHARSET th_cells=%d th_cells_with_thai=%d en_cells_with_thai=%d id_cells_with_thai=%d missing_markers=%d'
          % (th_cells, th_with_thai, en_with_thai, id_with_thai, missing_markers))
    print('SELF_CONTAINED external_refs=%d script_tags=%d link_tags=%d img_tags=%d'
          % (external_refs, script_tags, link_tags, img_tags))
    print('UTF8 valid=%d bom=%d doctype_first=%d' % (valid, bom, doctype_first))

    ok = (
        len(found) == len(expected) and duplicate_ids == 0 and order_wrong == 0
        and match_id == len(expected) and match_en == len(expected)
        and match_th == len(expected) and mismatch == 0
        and th_cells == len(expected) and th_with_thai == th_cells
        and en_with_thai == 0 and id_with_thai == 0 and missing_markers == 0
        and external_refs == 0 and script_tags == 0 and link_tags == 0 and img_tags == 0
        and valid == 1 and bom == 0 and doctype_first == 1
    )

    if args.export:
        with open(args.export, encoding='utf-8') as handle:
            export_text = handle.read()
        export_flat = squash(export_text)
        tokens = ID_TOKEN.findall(export_text)
        token_counts = Counter(tokens)
        export_distinct = len(token_counts)
        export_dup = sum(1 for count in token_counts.values() if count > 1)
        en_found = sum(1 for row in expected if squash(row[1]) in export_flat)
        th_found = sum(1 for row in expected if squash(row[2]) in export_flat)
        print('EXPORT distinct_ids=%d duplicate_ids=%d en_found=%d th_found=%d'
              % (export_distinct, export_dup, en_found, th_found))
        ok = (ok and export_distinct == len(expected) and set(token_counts) == expected_set
              and export_dup == 0 and en_found == len(expected) and th_found == len(expected))

    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
