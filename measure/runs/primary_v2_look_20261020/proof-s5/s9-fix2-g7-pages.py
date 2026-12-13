# Gate F2-G7 detail (track primary_v2_look_20261020, task S9.F2.3): for a differing page, the sorted-word multiset digest and the 100 dpi pixel difference against the round 1 page one earlier. Usage: python3 -I -B s9-fix2-g7-pages.py <new.pdf> <round-1-copy.pdf>; the page numbers are 61 and 92.
import hashlib, re, subprocess, sys, os, tempfile
THAI = re.compile('[\u0e00-\u0e7f]')
FOOT = re.compile(r'^\s*Page\s+\d+\s*$')
new, old = sys.argv[1], sys.argv[2]
def text(pdf, page):
    t = subprocess.run(['pdftotext','-f',str(page),'-l',str(page),pdf,'-'],capture_output=True,text=True).stdout
    t = THAI.sub('', t)
    lines = [l for l in t.splitlines() if not FOOT.match(l)]
    return ' '.join(lines).split()
def digest(words):
    return hashlib.sha256('\n'.join(sorted(words)).encode()).hexdigest()[:16], len(words)
def raster(pdf, page, d):
    base = os.path.join(d, 'r')
    subprocess.run(['pdftoppm','-r','100','-f',str(page),'-l',str(page),'-gray',pdf,base],check=True)
    fn = [f for f in os.listdir(d) if f.startswith('r')][0]
    p = os.path.join(d, fn); data = open(p,'rb').read(); os.remove(p); return data
def pgm(data):
    parts = data.split(None, 4)  # P5 w h max rest
    w, h = int(parts[1]), int(parts[2]); return w, h, parts[4][-w*h:]
for pn in (61, 92):
    a = text(new, pn); b = text(old, pn-1)
    da, db = digest(a), digest(b)
    with tempfile.TemporaryDirectory(dir='/home/daniebo/.cache/tmp') as d:
        ra = pgm(raster(new, pn, d)); rb = pgm(raster(old, pn-1, d))
    same_dims = ra[:2] == rb[:2]
    diff = sum(1 for x, y in zip(ra[2], rb[2]) if x != y) if same_dims else -1
    big = sum(1 for x, y in zip(ra[2], rb[2]) if abs(x-y) > 32) if same_dims else -1
    print(f'page {pn}: new words {da[1]} multiset {da[0]}; round 1 page {pn-1} words {db[1]} multiset {db[0]}; multiset equal {da==db}; raster {ra[0]}x{ra[1]} vs {rb[0]}x{rb[1]}; differing pixels {diff}; differing by more than 32 levels {big}')
