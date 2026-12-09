import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { componentApiForPlatform, componentApiSource } from '../../apps/docs/src/lib/docs/component-api-data.js';

const repositoryRoot = resolve(import.meta.dirname, '../..');
const componentsRoot = resolve(repositoryRoot, 'packages/aesir-svelte/src/components');
const elementsRoot = resolve(repositoryRoot, 'packages/aesir-html/src/elements');
const read = (path) => readFileSync(path, 'utf8');

const apiRow = ({ name, type, default: defaultValue, description }) => {
  const rowName = typeof name === 'string' ? name : name.value;
  const values = type.split(' | ');
  return {
    name: rowName.replace(/ slot$/, ''),
    kind: type.startsWith('Snippet') || type === 'slot' ? 'slot' : type === 'CustomEvent' || (rowName.startsWith('on') && type.includes('=>')) ? 'event' : 'prop',
    type,
    ...(values.every((value) => /^'[^']*'$/.test(value)) && { values: values.map((value) => value.slice(1, -1)) }),
    default: defaultValue,
    flags: typeof name === 'string' ? [] : name.badges.map((badge) => badge.label),
    description
  };
};

const apiGroups = (sources, platform) =>
  sources.flatMap(([route, title]) => {
    const groups = componentApiForPlatform(route, platform);
    const index = componentApiForPlatform(route, 'svelte').findIndex((group) => group.title === title);
    return (title ? [groups[index]] : groups).filter(Boolean).map((group) => ({ ...group, rows: group.rows.map(apiRow) }));
  });

export const componentManifest = () =>
  readdirSync(componentsRoot)
    .filter((name) => name.startsWith('aesir-'))
    .sort()
    .map((name) => {
      const files = readdirSync(resolve(componentsRoot, name), { recursive: true })
        .filter((file) => /\.(svelte|js|ts)$/.test(file))
        .sort();
      const sources = files.map((file) => componentApiSource(`${name}/${file}`)).filter(Boolean);
      const source = files.map((file) => read(resolve(componentsRoot, name, file))).join('\n');
      const exports = [...read(resolve(componentsRoot, name, 'index.js')).matchAll(/export\s*{([^}]*)}/g)].flatMap((match) => match[1].split(',').map((entry) => entry.trim().split(/\s+/).at(-1)));
      const tags = readdirSync(elementsRoot)
        .filter((file) => file === `${name}.svelte` || read(resolve(elementsRoot, file)).includes(`@aesir/svelte/components/${name}'`))
        .map((file) => basename(file, '.svelte'));

      return {
        name,
        svelte: { import: `@aesir/svelte/components/${name}`, exports: exports.filter((entry) => /^[A-Z]/.test(entry)).sort() },
        html: tags.map((tag) => ({ tag, import: `@aesir/html/components/${tag}` })),
        docs: [...new Set(sources.map(([route]) => route))],
        api: { svelte: apiGroups(sources, 'svelte'), html: apiGroups(sources, 'html') },
        tokens: [...new Set(source.match(/var\(--ds-[\w-]+/g)?.map((token) => token.slice(4)))].sort()
      };
    });

if (process.argv[1] === import.meta.filename) {
  writeFileSync(resolve(repositoryRoot, 'apps/docs/static/exports/component-manifest.json'), `${JSON.stringify(componentManifest(), null, 2)}\n`);
  console.log('Wrote the Aesir component manifest into the documentation assets.');
}
