#!/usr/bin/env python3
"""Apply the Phase 5 audit content fixes B-1, M-6, and m-8 (print audit of proof v1) to week files.

Usage: jr-green-p59-apply.py <week-number> <input-file> <output-file>

The script edits the text of one week file with exact string replacements. Each replacement must
match exactly the expected number of times, else the script exits 1 and writes nothing. It runs on
the work copy and on the HEAD copy of a file, so the commit can hold only these edits.
"""
import re
import sys

# m-8: the write-word of check row 7 and the word that step E5 says for it.
WRITE_WORD = {9: ('dad', 'dot'), 10: ('man', 'sad'), 11: ('ten', 'den'), 12: ('hat', 'had'), 13: ('pot', 'not'), 14: ('fan', 'hot'), 15: ('dog', 'peg')}

# M-6: the home card words.
HOME_WORDS = {11: (['egg', 'elephant', 'ten'], ['egg', 'elephant', 'elbow']), 15: (['goat', 'girl', 'dog'], ['goat', 'girl', 'garden'])}


def sub_once(text, pattern, repl, count=1):
    new, n = re.subn(pattern, repl, text)
    if n != count:
        sys.exit(f'pattern matched {n} times, expected {count}: {pattern[:120]}')
    return new


def fix_e5_lines(text, old, new):
    """Replace the write-word in the 3 lines of step E5 (English and Thai) that name it."""
    # teacherActions and studentActions: the word in straight quotes after "word" / "write" / the Thai write verb.
    pats = [
        (r'(and the word \\")' + old + r'(\\"\.)', r'\g<1>' + new + r'\g<2>'),
        (r'(write the letter [a-z], and write \\")' + old + r'(\\"\.)', r'\g<1>' + new + r'\g<2>'),
        (r'(Then write the word )' + old + r'(\.\\")', r'\g<1>' + new + r'\g<2>'),
        (r'(จากนั้นเขียนตัวอักษร [a-z] และคำ \\")' + old + r'(\\")', r'\g<1>' + new + r'\g<2>'),
        (r'(แล้วเขียนคำ )' + old + r'(\\")', r'\g<1>' + new + r'\g<2>'),
        (r'(และเขียน \\")' + old + r'(\\")', r'\g<1>' + new + r'\g<2>'),
    ]
    for pattern, repl in pats:
        text = sub_once(text, pattern, repl)
    return text


def main():
    week, src, dst = int(sys.argv[1]), sys.argv[2], sys.argv[3]
    text = open(src, encoding='utf-8').read()
    if week == 16:
        # B-1: the day-2 picture-sort asks the first sound, with pictures that start with /a/ and /e/.
        pattern = (r'("position": )"middle"(,\s+"groups": \[\s+\{\s+"sound": "/a/",\s+"pictures": \[\s+)"cat",\s+"hat",\s+"bag"'
                   r'(\s+\]\s+\},\s+\{\s+"sound": "/e/",\s+"pictures": \[\s+)"ten",\s+"pen",\s+"bed"')
        m = re.search(pattern, text)
        if not m:
            sys.exit('w16 day-2 picture-sort not found')
        indent = re.search(r'\n(\s+)"cat"', m.group(0)).group(1)
        repl = (r'\g<1>"first"\g<2>"apple",\n' + indent + '"ant"' + r'\g<3>"egg",' + '\n' + indent + '"elephant"')
        text = sub_once(text, pattern, repl)
    else:
        old, new = WRITE_WORD[week]
        text = sub_once(text, r'("kind": "write-word",\s+"word": )"' + old + '"', r'\g<1>"' + new + '"')
        text = fix_e5_lines(text, old, new)
        if week in HOME_WORDS:
            o, n = HOME_WORDS[week]
            pattern = r'("home": \{\s+"words": \[\s+)"' + o[0] + r'",\s+"' + o[1] + r'",\s+"' + o[2] + '"'
            indent = re.search(r'"home": \{\s+"words": \[\n(\s+)', text).group(1)
            text = sub_once(text, pattern, r'\g<1>"' + n[0] + '",\\n' + indent + '"' + n[1] + '",\\n' + indent + '"' + n[2] + '"')
    open(dst, 'w', encoding='utf-8').write(text)


main()
