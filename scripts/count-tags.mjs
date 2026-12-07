// Рахує статті за тегами: лише опубліковані словникові статті та гайди.
// Запуск: node scripts/count-tags.mjs
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const DIRS = ['src/content/dreams', 'src/content/guides'];
const counts = new Map();

for (const dir of DIRS) {
  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  } catch {
    continue;
  }
  for (const f of files) {
    const raw = await readFile(path.join(dir, f), 'utf-8');
    if (/^draft:\s*true\s*$/m.test(raw)) continue;
    const m = raw.match(/^tags:\s*\[(.*)\]\s*$/m);
    if (!m) continue;
    const tags = m[1]
      .split(',')
      .map((t) => t.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean)
      .map((t) => t.toLowerCase().replace(/\s+/g, '-'));
    for (const t of new Set(tags)) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
  }
}

const rows = [...counts.entries()].sort((a, b) => a[1] - b[1]);
const single = rows.filter(([, n]) => n < 3).length;
console.log(rows.map(([t, n]) => `${n}\t${t}`).join('\n'));
console.log(`\nТегів: ${rows.length}, з менш ніж 3 статтями: ${single}`);