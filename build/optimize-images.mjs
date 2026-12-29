/**
 * Makes light WebP copies of everything in assets/images/.
 *
 *   npm install        (once, installs the image tool)
 *   npm run images     (after adding or replacing a picture)
 *
 * The originals are never touched. Copies go to assets/images/web/ and the
 * build uses them automatically. A picture without copies still works: the
 * page simply loads the original.
 */
import { readdirSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { webName, WEB_WIDTHS } from './lib/web-images.mjs';

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.error('The image tool is not installed yet. Run "npm install" once, then "npm run images" again.');
  process.exit(1);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets/images');
const OUT = path.join(SRC, 'web');
mkdirSync(OUT, { recursive: true });

let before = 0;
let made = 0;
for (const file of readdirSync(SRC)) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const src = path.join(SRC, file);
  const { width } = await sharp(src).metadata();
  const widths = WEB_WIDTHS.filter((w) => w < width);
  if (width <= WEB_WIDTHS.at(-1)) widths.push(width);
  before += statSync(src).size;
  for (const w of widths) {
    const out = path.join(OUT, webName(file, w));
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) continue;
    await sharp(src).resize({ width: w }).webp({ quality: 80 }).toFile(out);
    made += 1;
  }
}
console.log(`Made ${made} WebP copies from ${(before / 1_048_576).toFixed(1)} MB of originals.`);
