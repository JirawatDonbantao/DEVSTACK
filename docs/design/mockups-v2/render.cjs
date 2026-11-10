// Offline SVG-to-PNG export for design artifacts only. No browser or application runtime.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('C:/Users/ACER/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
(async () => {
  const root = __dirname;
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const names = process.argv.slice(2);
  const screens = manifest.screens.filter(s => !names.length || names.includes(s.id));
  for (const s of screens) {
    await sharp(path.join(root, s.svg)).png().toFile(path.join(root, s.png));
  }
  console.log(JSON.stringify({exported:screens.length,renderer:'sharp SVG rasterizer; no browser'}));
})().catch(error => { console.error(error); process.exitCode = 1; });
