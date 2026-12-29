/** Light WebP copies: how they are named, and how the build finds them. */
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const WEB_WIDTHS = [640, 1280, 1920, 2880];
const DIR = 'assets/images/web';

/** "Overdawn_Main Menu.jpg", 640 -> "Overdawn_Main-Menu-jpg-640.webp" */
export const webName = (file, width) =>
  `${path.basename(file).replace(/\.(\w+)$/, '-$1').replace(/[^\w-]+/g, '-')}-${width}.webp`;

let cache;
/** Every light copy of `src`, smallest first: [{ src, width }]. */
export function webVariants(root, src) {
  const dir = path.join(root, DIR);
  cache ??= existsSync(dir) ? readdirSync(dir) : [];
  const stem = webName(src, 0).replace(/0\.webp$/, '');
  return cache
    .filter((f) => f.startsWith(stem) && /^\d+\.webp$/.test(f.slice(stem.length)))
    .map((f) => ({ src: `${DIR}/${f}`, width: Number(f.slice(stem.length).replace('.webp', '')) }))
    .sort((a, b) => a.width - b.width);
}
