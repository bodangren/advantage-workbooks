"""Measures the 7 letter cells of the unit 2 student book at 600 dpi: the clear gap from the INNER edge of the
frame to the ink, at the top, the bottom, the left and the right. Usage: python3 -I cells600.py <pdf> <outdir>"""
import subprocess, sys, os, warnings
warnings.filterwarnings('ignore')
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
MM = 25.4 / 600
PAGES = [(4, 'd'), (22, 'a'), (40, 'e'), (58, 'h'), (76, 'o'), (94, 'f'), (112, 'g')]
NAMES = ['Model', 'Trace1', 'Trace2', 'Trace3', 'Dot', 'Own']


def runs(vals, thr):
    out, s = [], None
    for i, v in enumerate(vals):
        if v > thr and s is None:
            s = i
        elif v <= thr and s is not None:
            out.append((s, i - 1)); s = None
    if s is not None:
        out.append((s, len(vals) - 1))
    return out


def main(pdf, outdir):
    os.makedirs(outdir, exist_ok=True)
    lines = []
    for page, letter in PAGES:
        base = os.path.join(outdir, f'raw-{page}')
        subprocess.run(['pdftoppm', '-r', '600', '-f', str(page), '-l', str(page), '-gray', '-png', pdf, base], check=True)
        f = [x for x in os.listdir(outdir) if x.startswith(f'raw-{page}-')][0]
        g = Image.open(os.path.join(outdir, f)).convert('L')
        W, H = g.size
        dark = g.point(lambda v: 255 if v < 110 else 0)
        # the Form-it block: rows 900..2000 at 600 dpi
        y0, y1 = 900, 2000
        band = dark.crop((0, y0, W, y1))
        colprof = list(band.resize((W, 1), Image.BOX).getdata())
        vl = [r for r in runs(colprof, 255 * 0.45) if r[1] - r[0] >= 6]
        # frame lines of the 6 cells: vertical runs of thickness about 14 px; pair them
        cols = [(a, b) for a, b in vl if (b - a) <= 30]
        # keep the vertical lines that belong to the cells (skip the outer A3 block frame): take the 12 lines inside
        cols = sorted(cols)
        # drop the first and the last (the outer block frame) when more than 12
        while len(cols) > 12:
            cols = cols[1:-1]
        if len(cols) != 12:
            lines.append(f'{letter} p{page}: expected 12 vertical frame lines, found {len(cols)}')
            continue
        for k, name in enumerate(NAMES):
            (la, lb), (ra, rb) = cols[2 * k], cols[2 * k + 1]
            xin0, xin1 = lb + 1, ra - 1
            seg = dark.crop((xin0, y0, xin1 + 1, y1))
            rowprof = list(seg.resize((1, y1 - y0), Image.BOX).getdata())
            hl = [r for r in runs(rowprof, 255 * 0.8) if r[1] - r[0] >= 6]
            if len(hl) < 2:
                lines.append(f'{letter} {name}: no horizontal frame found'); continue
            top, bot = hl[0], hl[-1]
            inner_top = y0 + top[1] + 1
            inner_bot = y0 + bot[0] - 1
            # ink inside the inner box (below 235 grey)
            box = (xin0, inner_top, xin1 + 1, inner_bot + 1)
            ink = g.crop(box).point(lambda v: 255 if v < 235 else 0).getbbox()
            if not ink:
                lines.append(f'{letter} p{page} {name:7s} empty'); continue
            l, t, r, b = ink
            w = box[2] - box[0]; h = box[3] - box[1]
            lines.append(f'{letter} p{page} {name:7s} inner-edge gap mm: top {t*MM:.2f} bottom {(h-b)*MM:.2f} left {l*MM:.2f} right {(w-r)*MM:.2f}')
        # crop of the whole form-it cell row for the record
        g.crop((cols[0][0] - 10, y0 + 100, cols[11][1] + 10, y0 + 1000)).save(os.path.join(outdir, f'letter-cells-{letter}-p{page}-600dpi.png'))
        os.remove(os.path.join(outdir, f))
    open(os.path.join(outdir, 'letter-margins-600dpi.txt'), 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))


main(sys.argv[1], sys.argv[2])
