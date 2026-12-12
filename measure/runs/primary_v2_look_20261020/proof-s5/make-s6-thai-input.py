"""The input of the Thai-lines task (track primary_v2_look_20261020, Phase S6).

It reads the rendered book HTML (not the PDF text layer) and lists every text string that does
not come from a lesson package: the front matter, the headers, the step labels, the instruction
text, and the answer key labels. A string "comes from a package" when it stands inside a string
of one of the 14 packages or of the 14 project lesson files. Each listed string is marked when it
holds Thai, and carries the book pages where it prints (a search in the Chrome book PDF).
It prints counts only and writes the list into the look folder of the book.

Usage: python3 -I -B make-s6-thai-input.py
"""

import json
import os
import re
import sys
from html.parser import HTMLParser

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402


# The translation page heading is a known line of the template; it is not a new Thai item.
KNOWN_HEADING = 'Full Article Translation (Thai'


def norm(text):
    """The text with single spaces."""
    return re.sub(r'\s+', ' ', text).strip()


def strings_of(node, out):
    """Every string of a JSON value."""
    if isinstance(node, str):
        out.append(norm(node))
    elif isinstance(node, dict):
        for value in node.values():
            strings_of(value, out)
    elif isinstance(node, list):
        for value in node:
            strings_of(value, out)


class Collector(HTMLParser):
    """Collects the text nodes of the book HTML with the class of their parent element."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.skip, self.nodes = [], 0, []

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'svg'):
            self.skip += 1
        if tag not in ('br', 'img', 'meta', 'link', 'input', 'hr', 'path', 'rect'):
            self.stack.append((tag, dict(attrs).get('class', '')))

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'svg'):
            self.skip = max(0, self.skip - 1)
        while self.stack and self.stack[-1][0] != tag:
            self.stack.pop()
        if self.stack:
            self.stack.pop()

    def handle_data(self, data):
        text = norm(data)
        if self.skip or not text:
            return
        context = next((cls for _tag, cls in reversed(self.stack) if cls), '')
        self.nodes.append((text, context))


def main():
    """Writes the list of the strings that no package holds."""
    pool = []
    for path in L.PACKAGES:
        strings_of(json.load(open(path, encoding='utf-8')), pool)
    for name in sorted(os.listdir(L.PROJECT)):
        strings_of(json.load(open(os.path.join(L.PROJECT, name), encoding='utf-8')), pool)
    big = '\n'.join(sorted(set(s for s in pool if s)))
    html = open(os.path.join(L.F, L.BOOK_HTML[1]), encoding='utf-8').read()
    parser = Collector()
    parser.feed(html)
    flat_pages = [norm(t) for t in L.page_texts(L.BOOK)]
    seen = {}
    total = in_package = 0
    for text, context in parser.nodes:
        if not re.search(r'[A-Za-z\u0e00-\u0e7f]', text):
            continue
        total += 1
        if text in big:
            in_package += 1
            continue
        # A node like "Thai: <gloss>" holds a template label and a package string. The tail stands in a
        # package, so the node is live; the label stays in the list as its own string.
        head, sep, tail = text.partition(': ')
        if sep and tail and tail in big and len(head) <= 40:
            in_package += 1
            text = head + ':'
            if text in big:
                continue
        entry = seen.setdefault(text, {'text': text, 'thai': bool(L.THAI.search(text)), 'known': text.startswith(KNOWN_HEADING), 'count': 0, 'context': context, 'pages': None})
        entry['count'] += 1
    for entry in seen.values():
        head = entry['text'][:60]
        entry['pages'] = [i + 1 for i, page in enumerate(flat_pages) if head in page][:30]
    items = sorted(seen.values(), key=lambda e: (not e['thai'], e['pages'][0] if e['pages'] else 9999, e['text']))
    out = os.path.join(L.LOOK, 'non-package-strings.json')
    json.dump({'source': f'{L.BOOK_HTML[1]} (rendered book HTML)', 'text_nodes': total, 'in_package': in_package,
               'not_in_package_unique': len(items), 'thai_unique': sum(1 for e in items if e['thai']),
               'thai_other_than_known_heading': sum(1 for e in items if e['thai'] and not e['known']), 'strings': items},
              open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'text nodes with letters {total}, from a package {in_package}, not from a package (unique) {len(items)}, with Thai {sum(1 for e in items if e["thai"])}, with Thai other than the known heading {sum(1 for e in items if e["thai"] and not e["known"])}')
    print(out)
    return 0


if __name__ == '__main__':
    sys.exit(main())
