"""The kit guard of the S9 fix round 3 (track primary_v2_look_20261020, gate F3-G5).

It proves that a built book HTML holds the committed print kit. The kit file holds the CSS of the
Chibi Quest look in one template literal (KIT_CSS). The wrapper writes that CSS into the book HTML
without a change, so the normalized CSS of the committed kit must be a substring of the normalized
HTML. A mutant of the Green role changes the kit file in the working tree while a build runs, and
the built HTML then holds the mutant instead of the committed kit.

It prints the counts of the rules it compares. It prints no book text.

Usage: python3 -I -B s9f3-kit-html-check.py <book html> <kit file>
"""

import re
import sys


def norm(text):
    """The text with every run of whitespace replaced by one space."""
    return re.sub(r'\s+', ' ', text).strip()


def kit_css(path):
    """The CSS of the kit file, taken from its KIT_CSS template literal."""
    text = open(path, encoding='utf-8').read()
    start = text.find('const KIT_CSS = `')
    if start < 0:
        raise SystemExit('the kit file holds no KIT_CSS template literal')
    body = text[start + len('const KIT_CSS = `'):]
    end = body.find('`')
    if end < 0:
        raise SystemExit('the KIT_CSS template literal has no closing backtick')
    return body[:end]


def rules(css):
    """The list of the selector and declaration texts of the CSS, one rule per list."""
    out = []
    for block in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
        selector = norm(block[0])
        body = norm(block[1])
        if selector and body:
            out.append((selector, body))
    return out


def main(argv):
    """Compares the committed kit with the built book HTML."""
    if len(argv) != 3:
        print('usage: s9f3-kit-html-check.py <book html> <kit file>', file=sys.stderr)
        return 2
    html = open(argv[1], encoding='utf-8').read()
    css = kit_css(argv[2])
    html_norm = norm(html)
    css_norm = norm(css)
    if css_norm and css_norm in html_norm:
        print(f'kit guard: the book HTML holds the committed kit ({len(rules(css))} rules, {len(css_norm)} characters)')
        return 0
    missing = []
    for selector, body in rules(css):
        if norm(f'{selector} {{ {body} }}') not in html_norm:
            missing.append(selector)
    print(f'kit guard: FAIL the book HTML does not hold the committed kit: {len(missing)} rules differ')
    for selector in missing[:12]:
        print(f'  the rule {selector} is not in the book HTML')
    if not missing:
        print('  every rule of the kit is in the book HTML, but the text of the kit is not one block')
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv))
