import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const destination = resolve(root, 'apps/docs/static/vendor/machines');
await mkdir(destination, { recursive: true });
for (const file of ['aesir-html.min.js', 'aesir-icons.min.js', 'aesir-typography.css']) {
  await cp(resolve(root, 'packages/aesir-html/dist', file), resolve(destination, file));
}
const source = await readFile(resolve(root, 'packages/aesir-html/examples/machines.html'), 'utf8');
await cp(resolve(root, 'packages/aesir-css/dist/aesir-themes.css'), resolve(destination, 'aesir-themes.css'));
await writeFile(resolve(destination, 'index.html'), source.replaceAll('../dist/', './').replace('../../aesir-css/dist/aesir-themes.css', './aesir-themes.css'));
for (const file of ['machines.js', 'machine-logs.js', 'machine-metrics.js']) {
  await cp(resolve(root, 'packages/aesir-html/examples', file), resolve(destination, file));
}
console.log('Copied standalone HTML Machines example and its Aesir assets.');
