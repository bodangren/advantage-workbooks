// Look judge S6 (gate S6-V10): decode every QR code of one raw RGBA raster with jsqr and print JSON lines.
// Usage: node look-judge-s6-qr.js <file.rgba> <width> <height>
// Each line: {"data": "...", "corners": [[x,y] x4], "version": n}. It blanks each decoded code and looks for the next.
const fs = require('fs');
const jsQR = require('/home/daniebo/Desktop/Workbooks/dashboard/node_modules/jsqr');
const [file, w, h] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const buf = fs.readFileSync(file);
const data = new Uint8ClampedArray(buf.buffer, buf.byteOffset, buf.length);
for (let n = 0; n < 6; n++) {
    const code = jsQR(data, w, h, { inversionAttempts: 'attemptBoth' });
    if (!code) break;
    const l = code.location;
    const pts = [l.topLeftCorner, l.topRightCorner, l.bottomRightCorner, l.bottomLeftCorner];
    console.log(JSON.stringify({ data: code.data, corners: pts.map((p) => [Math.round(p.x), Math.round(p.y)]), version: code.version }));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 8), x1 = Math.min(w - 1, Math.ceil(Math.max(...xs)) + 8);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 8), y1 = Math.min(h - 1, Math.ceil(Math.max(...ys)) + 8);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * w + x) * 4; data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = 255; }
}
