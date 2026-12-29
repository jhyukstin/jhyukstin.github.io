/** The main picture of every project, for the scripts that redraw the art. */
import { readdirSync } from 'node:fs';
const dir = new URL('../content/projects/', import.meta.url);
const all = await Promise.all(readdirSync(dir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).map((f) => import(new URL(f, dir)).then((m) => m.default)));
export default all.map((p) => { const pic = p.hero?.src ? p.hero : p.thumbnail; return { slug: p.slug, src: pic?.src, focus: pic?.focus, dark: pic?.dark }; }).filter((p) => p.src);
