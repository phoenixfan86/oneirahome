// Генерує унікальні title і description для добірок на основі символів статей.
// Запуск: node scripts/build-roundup-meta.mjs --dry-run   (лише показує)
//         node scripts/build-roundup-meta.mjs             (записує файли)
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROUNDUP_DIR = 'src/content/roundups';
const DREAM_DIR = 'src/content/dreams';
const DRY = process.argv.includes('--dry-run');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

async function symbolFor(slug) {
  try {
    const raw = await readFile(path.join(DREAM_DIR, `${slug}.md`), 'utf-8');
    const m = raw.match(/^symbol:\s*"?([^"\n]+)"?\s*$/m);
    return m ? m[1].trim() : slug.replace(/-/g, ' ');
  } catch {
    return slug.replace(/-/g, ' ');
  }
}

function clip(s, max) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1).replace(/\s+\S*$/, '');
  return cut + '…';
}

for (const f of (await readdir(ROUNDUP_DIR)).filter((f) => f.endsWith('.json'))) {
  const file = path.join(ROUNDUP_DIR, f);
  const data = JSON.parse(await readFile(file, 'utf-8'));
  const slugs = data.dreamSlugs ?? [];
  const symbols = await Promise.all(slugs.map(symbolFor));
  const category = data.category ? cap(data.category) : '';

  const title = clip(
    `Top ${slugs.length} ${category} Dreams: ${symbols.slice(0, 3).map(cap).join(', ')}`,
    60
  );
  const description = clip(
    `${cap(symbols.join(', '))}: ${slugs.length} ${data.category ?? ''} dreams explained, with common scenarios and questions to reflect on.`,
    155
  );

  console.log(`${f}\n  title: ${title}\n  desc:  ${description}\n`);

  if (!DRY) {
    data.title = title;
    data.description = description;
    await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  }
}
console.log(DRY ? '(dry-run, файли не змінено)' : 'Готово.');