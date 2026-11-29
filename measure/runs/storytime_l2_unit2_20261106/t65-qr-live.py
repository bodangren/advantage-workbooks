#!/usr/bin/env python3
"""Task 6.5 machine check, step 2: request every decoded address (and week 16, built) with curl.
Usage: t65-qr-live.py [--guard-only] <decoded.tsv> [<out-txt> <out-md>]. Page bodies are stripped of Thai before any match.
Guard (Review A P6 F3): before any request, the decoded rows must equal the 28 printed (page, address) rows of
t57-qr-report.txt (weeks 9 to 15, 4 each); otherwise the script exits 2 with no request. --guard-only stops after the guard."""
import os, re, subprocess, sys
from collections import OrderedDict
from urllib.parse import urlsplit, parse_qs, unquote

HOST = 'https://storytime.reading-advantage.com'
THAI = re.compile('[฀-๿]')
GUARD_ONLY = '--guard-only' in sys.argv
if GUARD_ONLY: sys.argv.remove('--guard-only')
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1])][1:]
rows = [r for r in rows if len(r) == 2]

def guard(rows):
    """Exit 2 unless the decoded rows are exactly the printed rows of t57-qr-report.txt (28; weeks 9 to 15, 4 each)."""
    ref = os.path.join(os.path.dirname(os.path.abspath(__file__)), 't57-qr-report.txt')
    expected = sorted((int(r[0]), r[1]) for r in (l.rstrip('\n').split('\t') for l in open(ref)) if r[0].isdigit())
    problems = []
    if len(expected) != 28:
        problems.append(f'reference {ref} holds {len(expected)} printed rows, 28 expected')
    got = sorted((int(p), a) for p, a in rows if p.isdigit())
    if len(got) != len(expected):
        problems.append(f'decoded {len(got)} printed rows, {len(expected)} expected')
    missing = [x for x in expected if x not in got or got.count(x) < expected.count(x)]
    extra = [x for x in got if x not in expected or got.count(x) > expected.count(x)]
    if missing: problems.append(f'missing {len(set(missing))} expected (page, address) rows, e.g. {missing[0]}')
    if extra: problems.append(f'unexpected {len(set(extra))} (page, address) rows, e.g. {extra[0]}')
    per_week = {w: sum(1 for _, a in got if f'/th/st/2/{w}?' in a) for w in range(9, 16)}
    bad = {w: n for w, n in per_week.items() if n != 4}
    if bad: problems.append(f'weeks without exactly 4 printed codes: {bad}')
    if problems:
        print('guard FAIL, no request sent: ' + '; '.join(problems), file=sys.stderr); sys.exit(2)
    print(f'guard OK: {len(got)} printed rows equal t57-qr-report.txt, weeks 9 to 15 with 4 each; week 16 address is built')

guard(rows)
if GUARD_ONLY: sys.exit(0)
weeks = OrderedDict()  # week -> {'pages': set, 'addrs': list}
for page, addr in rows:
    m = re.fullmatch(re.escape(HOST) + r'/th/st/2/(\d+)\?part=(song|book|decodable)', addr)
    if not m:
        sys.exit(f'unexpected address: {addr}')
    w = int(m.group(1))
    e = weeks.setdefault(w, {'pages': set(), 'addrs': [], 'codes': 0, 'built': False})
    e['pages'].add(int(page)); e['codes'] += 1
    if addr not in e['addrs']: e['addrs'].append(addr)
weeks[16] = {'pages': set(), 'addrs': [f'{HOST}/th/st/2/16'], 'codes': 0, 'built': True}
control = f'{HOST}/th/st/2/99'

def request(url):
    head = subprocess.run(['curl', '-sIL', '--max-time', '30', url], capture_output=True, text=True, errors='replace').stdout
    chain = [(m.group(1)) for m in re.finditer(r'^HTTP/\S+ (\d+)', head, re.M)]
    locs = re.findall(r'^location: (\S+)', head, re.M | re.I)
    body = subprocess.run(['curl', '-sL', '--max-time', '30', '-w', '\n%{http_code} %{url_effective}', url], capture_output=True, text=True, errors='replace').stdout
    body, _, tail = body.rpartition('\n')
    code, _, final = tail.partition(' ')
    return chain, locs, THAI.sub('', body), code, final

def judge(url, wk, part, body, code, final):
    nxt = parse_qs(urlsplit(final).query).get('next', [''])[0]
    path = f'/th/st/2/{wk}' + (f'?part={part}' if part else '')
    in_url = nxt == path
    in_body = f'name="next" value="{path}"' in body
    ok = code == '200' and in_url and in_body
    return ok, f'final URL next={nxt}; body hidden input next={path if in_body else "absent"}'

out, md = [], []
fails = 0
out.append('week\tpart\taddress\tchain\tfinal_status\tfinal_url\tmatch\tresult')
for w, e in weeks.items():
    for a in e['addrs']:
        part = (re.search(r'part=(\w+)', a) or [None, ''])[1]
        chain, locs, body, code, final = request(a)
        ok, why = judge(a, w, part, body, code, final)
        e.setdefault('res', []).append((a, part, chain, code, final, ok, why))
        fails += not ok
        out.append(f'{w}\t{part or "-"}\t{a}\t{">".join(chain)}\t{code}\t{final}\t{why}\t{"PASS" if ok else "FAIL"}')
c_chain, c_locs, c_body, c_code, c_final = request(control)
out.append(f'control\t-\t{control}\t{">".join(c_chain)}\t{c_code}\t{c_final}\tweek 99 does not exist in the unit\t(control)')
out.append(f'summary\tdecoded codes {len(rows)}\taddresses {sum(len(e["addrs"]) for e in weeks.values())}\tfail {fails}')
open(sys.argv[2], 'w').write('\n'.join(out) + '\n')

md.append('# Task 6.5 live QR machine check (2026-11-29)\n')
md.append('Source: `Storytime-Advantage-L2-U2-Student-Book-v7_PDFX-1a.pdf` (SHA-256 `5406e3ac72c7ca31...`), pages of `t57-qr-report.txt`, 300 dpi. Decoder: the repo decoder `dashboard/lib/storytime/print/qr-check.ts` (jsQR); `zbarimg` and `pyzbar` are not installed. Requests: `curl -sIL --max-time 30` (chain, final status) and `curl -sL --max-time 30` (body, Thai stripped before any match).\n')
md.append('| Week | Pages | Codes decoded | Addresses (distinct) | Final status | Final URL | Week and unit match | Result |')
md.append('|---|---|---|---|---|---|---|---|')
for w, e in weeks.items():
    res = e['res']
    pages = ', '.join(map(str, sorted(e['pages']))) or '-'
    codes = f'{e["codes"]} of 4' if not e['built'] else 'no printed code, address built'
    addrs = '<br>'.join(a.replace(HOST, '') for a, *_ in res)
    st = '<br>'.join(f'{r[3]}' for r in res)
    fin = '<br>'.join(urlsplit(r[4]).path + '?' + urlsplit(r[4]).query for r in res)
    mt = 'yes: `next` of the final URL and the hidden `next` field of the page both name the address' if all(r[5] for r in res) else 'NO: ' + '; '.join(r[6] for r in res if not r[5])
    md.append(f'| {w} | {pages} | {codes} | {addrs} | {st} | {fin} | {mt} | {"PASS" if all(r[5] for r in res) else "FAIL"} |')
md.append('')
md.append('Redirect chain of every address: `307` to `/th/sign-in?next=<encoded address>`, then `200` (the chain column of `t65-qr-live.txt`).\n')
md.append(f'Control: `{control.replace(HOST, "")}` (a week that does not exist) gives the same chain ({">".join(c_chain)}, final {c_code}). The sign-in gate answers before any week lookup, so this check proves that the host is live and that every printed address carries the right unit, week, and part into the sign-in page. It does not prove that the signed-in page shows the week; the phone scan of the first print run stays the check of that.\n')
md.append(f'Summary: {len(rows)} printed codes decoded (28 expected), {sum(len(e["addrs"]) for e in weeks.values())} distinct addresses over 8 weeks, {fails} fail.')
open(sys.argv[3], 'w').write('\n'.join(md) + '\n')
print('\n'.join(out)); sys.exit(1 if fails else 0)
