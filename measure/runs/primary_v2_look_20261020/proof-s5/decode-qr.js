// Decodes the QR codes of one raw RGBA raster with jsqr (the S6 gate S6-V11).
// Usage: node decode-qr.js <file.rgba> <width> <height>
// It decodes one code, blanks it out, and looks for the next, so a page with 2 codes lists both.
const fs = require('fs');
const jsQR = require('/home/daniebo/Desktop/Workbooks/dashboard/node_modules/jsqr');
const [file, w, h] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const buf = fs.readFileSync(file);
const data = new Uint8ClampedArray(buf.buffer, buf.byteOffset, buf.length);
for (let n = 0; n < 6; n++) {
    const code = jsQR(data, w, h, { inversionAttempts: 'attemptBoth' });
    if (!code) break;
    console.log(code.data);
    const xs = [code.location.topLeftCorner, code.location.topRightCorner, code.location.bottomLeftCorner, code.location.bottomRightCorner];
    const x0 = Math.max(0, Math.floor(Math.min(...xs.map((p) => p.x))) - 8), x1 = Math.min(w - 1, Math.ceil(Math.max(...xs.map((p) => p.x))) + 8);
    const y0 = Math.max(0, Math.floor(Math.min(...xs.map((p) => p.y))) - 8), y1 = Math.min(h - 1, Math.ceil(Math.max(...xs.map((p) => p.y))) + 8);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * w + x) * 4; data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = 255; }
}
