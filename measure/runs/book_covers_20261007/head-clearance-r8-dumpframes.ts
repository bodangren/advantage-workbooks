// Writes the scaled kit frame for several logo scales to ~/.cache/covers-r8/frame-<scale>.png (input of head-clearance-r8-build.py). Run from dashboard/: npx tsx <this file>
import fs from 'fs';
import { scaleFrameLogo } from '/home/daniebo/Desktop/Workbooks/dashboard/lib/covers/compose';
(async () => {
    const f = fs.readFileSync('/home/daniebo/Desktop/Workbooks/assets/cover-kit/front-frame.png');
    for (const s of [0.733, 0.734, 0.735, 0.736, 0.737]) fs.writeFileSync(process.env.HOME + `/.cache/covers-r8/frame-${s}.png`, await scaleFrameLogo(f, s));
})();
