// scripts/closed-tag-redirects.mjs
// Додає 301 з закритих тегів на /tags/. Наявні редиректи не чіпає.
// Запуск: node scripts/closed-tag-redirects.mjs --dry-run
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DRY = process.argv.includes('--dry-run');
const MIN = 3;
const DIR = 'src/content/dreams';

const counts = new Map();
for (const f of (await readdir(DIR)).filter((f) => f.endsWith('.md'))) {
  const raw = await readFile(path.join(DIR, f), 'utf-8');
  if (/^draft:\s*true\s*$/m.test(raw)) continue;
  const m = raw.match(/^tags:\s*\[(.*)\]\s*$/m);
  if (!m) continue;
  const tags = m[1].split(',').map((t) => t.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  for (const t of new Set(tags)) counts.set(t, (counts.get(t) ?? 0) + 1);
}

// Теги з пробілами пропускаємо: їх URL треба кодувати окремо.
const closed = [...counts.entries()]
  .filter(([t, n]) => n < MIN && /^[a-z0-9-]+$/i.test(t))
  .map(([t]) => t);

const vercelPath = 'vercel.json';
const vercel = JSON.parse(await readFile(vercelPath, 'utf-8'));
const existing = vercel.redirects ?? [];

const fresh = closed
  .map((t) => ({ source: `/tags/${t}/`, destination: '/tags/', permanent: true }))
  .filter((r) => !existing.some((e) => e.source === r.source));

vercel.redirects = [...existing, ...fresh];

if (!DRY) await writeFile(vercelPath, JSON.stringify(vercel, null, 2) + '\n', 'utf-8');
console.log(`Закритих тегів: ${closed.length}. Нових редиректів: ${fresh.length}.${DRY ? ' (dry-run)' : ''}`);