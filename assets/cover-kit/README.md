# Cover kit

The layers that every Primary Advantage cover shares (track `book_covers_20261007`). The cover
script puts the book art under these layers and sets the text on top.

| File | What | Source |
|---|---|---|
| `front-frame.png` | Level bar with "LV", PA logo, empty title banner | Canva export, page 8 (Origins 3.2 front) |
| `back-overlay.png` | Paper panel (84% opacity), RA logo, CEFR steps, QR code (LINE link, see below), wooden sign (85% opacity) | Canva export, page 9 (Origins 3.2 back); QR code painted by `paintLineQr` |
| `badge-a1.png` | CEFR badge A1 (levels 1–6) | Canva export, page 9 |
| `badge-a2.png` | CEFR badge A2 (levels 7–9: GSE 30–42), at the A1 place and size | Reading Advantage export, `Level 4 Back.svg` |
| `kit.json` | Source files with SHA-256; page size; layer files | made by the script |
| `refs/heroes.png` | The boy and the girl, cut from the Quest 4 front art | reference picture for Muse |
| `refs/fox.png` | The fox, cut from the Origins 3.2 front art | reference picture for Muse |

- **Size:** each layer is RGBA, 2480 × 3366 px (210 × 285 mm at 300 ppi). Canva drew the layer
  pictures at about 128 ppi, so the layers are not sharper than the Canva covers.
- **Export:** `Primary ADVANTAGE (210 x 285 mm) (210 x 285 mm).zip`, Canva SVG, 2026-10-07 (Daniel).
  The A2 badge comes from `Reading Advantage (210 x 285 mm).zip` (same date).
- **To make the kit again** (after a new Canva export):

  ```
  cd dashboard
  npx tsx scripts/covers/extract-kit.ts --front 8.svg --back 9.svg --badge "A2=Level 4 Back.svg"
  ```

  The script removes every other element from the page and renders the rest in Chrome with a
  transparent background, so the masks, clips, and opacities stay as Canva drew them.

## Back-cover QR code (Q-WB-20)

- **Link:** `https://line.me/ti/p/Pf7_EF98Pv`, the LINE Official account. Daniel chose it on
  2026-10-25 (Q-WB-20, resolved). The Canva export carries the old link `https://scanned.page/SuNe6d`.
- **Code:** generated with `qrcode-generator` (`paintLineQr` in `dashboard/lib/covers/line-qr.ts`).
  Version 3 (29 modules), error correction Q, mask 4. The October printer files have the same code.
- **Size:** 9 px per module (0.76 mm at 300 ppi), on the white plate of 350 x 355 px at x 1658,
  y 2814. The code starts at x 1702, y 2861 in the kit. The print pipeline moves it 2 px right, so the
  printed code starts at x 1704, the place of the October printer files.
- **Step:** `extract-kit.ts` paints the code after it renders `back-overlay.png`, so a new extract
  keeps the link.
- **SHA-256 of `back-overlay.png`:**
  - before (Canva extract, old link): `77980e5659cb28e8082e28964f48996271de0b5d62af0ba0d95b2e4dc9b18e6d`
  - after (LINE link): `ef3a3c9e82a4d1e3793c0f0f7715c79b94ea5d3285507857439bceb7f5a7b114`
- **Check:** `dashboard/__tests__/covers-qr-link.test.ts` decodes the code of this layer and of
  the 16 back covers.
