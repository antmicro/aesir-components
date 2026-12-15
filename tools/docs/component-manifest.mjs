import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { componentApiForPlatform, componentApiSource } from '../../apps/docs/src/lib/docs/component-api-data.js';
import { alternativeRoute, chartGuidance, componentDocsRoute, componentGuidance } from '../../apps/docs/src/lib/docs/component-guidance.js';
import { readComponentExamples } from './example-source.mjs';

const repositoryRoot = resolve(import.meta.dirname, '../..');
const componentsRoot = resolve(repositoryRoot, 'packages/aesir-svelte/src/components');
const elementsRoot = resolve(repositoryRoot, 'packages/aesir-html/src/elements');
const staticRoot = resolve(repositoryRoot, 'apps/docs/static');
const docsSource = resolve(repositoryRoot, 'apps/docs/src');
const read = (path) => readFileSync(path, 'utf8');
const publicDocs = (route) => `${route.replace(/^\/|\/$/g, '')}.html`;

const apiRow = ({ name, type, default: defaultValue, description }) => {
  const rowName = typeof name === 'string' ? name : name.value;
  const values = type.split(' | ');
  return {
    name: rowName.replace(/ slot$/, ''),
    kind: type.startsWith('Snippet') || type === 'slot' ? 'slot' : type.startsWith('CustomEvent') || (rowName.startsWith('on') && type.includes('=>')) ? 'event' : 'prop',
    type,
    ...(values.every((value) => /^'[^']*'$/.test(value)) && { values: values.map((value) => value.slice(1, -1)) }),
    default: defaultValue,
    flags: typeof name === 'string' ? [] : name.badges.map((badge) => badge.label),
    description
  };
};

const apiGroups = (route, platform, groupTitle) => {
  const groups = componentApiForPlatform(route, platform);
  const index = componentApiForPlatform(route, 'svelte').findIndex((group) => group.title === groupTitle);
  return (groupTitle ? [groups[index]] : groups).filter(Boolean).map((group) => ({ ...group, rows: group.rows.map(apiRow) }));
};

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
      const route = componentDocsRoute(name);
      const guidance = componentGuidance[name];

      const routes = [route, ...(name === 'aesir-chart' ? Object.keys(chartGuidance).map((type) => `/docs/charts/${type}/`) : [])];
      const sharedPage = Object.keys(componentGuidance).some((other) => other !== name && componentDocsRoute(other) === route);
      const examples = routes.flatMap((page) => readComponentExamples(page, docsSource, guidance.comparison).map((example) => ({ ...example, route: page })));

      return {
        name,
        svelte: { import: `@aesir/svelte/components/${name}`, exports: exports.filter((entry) => /^[A-Z]/.test(entry)).sort() },
        html: tags.map((tag) => ({ tag, import: `@aesir/html/components/${tag}` })),
        docs: [...new Set([...routes, ...sources.map(([route]) => route)])],
        api: { svelte: apiGroups(route, 'svelte', sharedPage && sources[0]?.[1]), html: apiGroups(route, 'html', sharedPage && sources[0]?.[1]) },
        tokens: [...new Set(source.match(/var\(--ds-[\w-]+/g)?.map((token) => token.slice(4)))].sort(),
        guidance: { ...guidance, ...(name === 'aesir-chart' && { variants: chartGuidance }) },
        examples: sharedPage ? examples.filter(({ svelte }) => exports.some((symbol) => new RegExp(`<${symbol}(?=[\\s/>])`).test(svelte))) : examples
      };
    });

const displayName = (name) =>
  name
    .slice('aesir-'.length)
    .replaceAll('-', ' ')
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
const markdownPath = (name) => `exports/components/${name}.md`;

const alternatives = (items, link = false) =>
  items.map((item) => {
    const name = displayName(item.chart ? 'aesir-' + item.chart : item.component);
    return `${link ? `[${name}](../../${publicDocs(alternativeRoute(item))})` : name} ${item.reason}`;
  });

const guidanceLine = ({ summary, useWhen, useInstead }) => `${summary} Use when: ${useWhen.join(' ')} Use instead: ${alternatives(useInstead).join('; ')}.`;
const cell = (value) =>
  String(value ?? '')
    .replaceAll('|', '\\|')
    .replaceAll('\n', ' ');
const apiTable = ({ title, rows, note }) => [
  `#### ${title}`,
  '',
  '| Name | Type | Default | Description |',
  '| --- | --- | --- | --- |',
  ...rows.map(({ name, type, default: defaultValue, description }) => `| ${[name, type, defaultValue, description].map(cell).join(' | ')} |`),
  '',
  ...(note ? [note, ''] : [])
];
const exampleMarkdown = ({ title, caption, svelte, html }, heading = '###') => [`${heading} ${title}`, '', caption, '', '~~~svelte', svelte, '~~~', '', ...(html ? ['~~~html', html, '~~~', ''] : [])];

export function componentMarkdown({ name, docs, svelte, html, api, guidance, examples }) {
  return [
    `# ${displayName(name)}`,
    '',
    guidance.summary,
    '',
    `[Component page](../../${publicDocs(docs[0])})`,
    '',
    `Svelte import: \`${svelte.import}\`.`,
    ...html.map((element) => `Custom Elements import: \`${element.import}\`.`),
    '',
    '## Usage',
    '',
    guidance.useWhen.join(' '),
    '',
    'Use instead:',
    '',
    ...alternatives(guidance.useInstead, true).map((item) => `- ${item}`),
    '',
    '### Composition',
    '',
    guidance.composition.join(' '),
    '',
    '### Content',
    '',
    guidance.content.join(' '),
    '',
    '### Accessibility',
    '',
    guidance.accessibility.join(' '),
    '',
    ...examples.filter(({ section }) => section === 'usage').flatMap((example) => exampleMarkdown(example, '####')),
    '## Examples',
    '',
    ...docs.flatMap((route) => {
      const samples = examples.filter((example) => example.route === route && example.section !== 'usage');
      const chart = guidance.variants?.[route.split('/').at(-2)];
      return [
        ...(chart ? [`### ${displayName('aesir-' + route.split('/').at(-2))}`, '', guidanceLine(chart), ''] : []),
        ...samples.flatMap((example) => exampleMarkdown(example, chart ? '####' : '###'))
      ];
    }),
    '## API Reference',
    '',
    '### Svelte',
    '',
    ...api.svelte.flatMap(apiTable),
    ...(api.html.length ? ['### Custom Elements', '', ...api.html.flatMap(apiTable)] : []),
    ''
  ].join('\n');
}

export function llmsText(manifest = componentManifest()) {
  return [
    '# Aesir',
    '',
    '> A design system for building Antmicro product interfaces in Svelte and with Custom Elements.',
    '',
    'Component guidance covers selection, alternatives, composition, content, and accessibility. The manifest also records imports, API details, and tokens.',
    '',
    '## Components',
    '',
    ...manifest.map(({ name, guidance }) => `- [${name}](${markdownPath(name)}): ${guidanceLine(guidance)}`),
    '',
    '## Chart types',
    '',
    ...Object.entries(chartGuidance).map(([name, guidance]) => `- [${name}](docs/charts/${name}.html): ${guidanceLine(guidance)}`),
    '',
    '## Resources',
    '',
    '- [Component manifest](exports/component-manifest.json): Structured guidance and API data for all components.',
    '- [Installation](docs/installation.html): Svelte and Custom Elements setup.',
    ''
  ].join('\n');
}

function writeSourceExports(manifest) {
  const root = resolve(staticRoot, 'exports/component-source');
  rmSync(root, { force: true, recursive: true });
  for (const platform of ['svelte', 'html']) mkdirSync(resolve(root, platform), { recursive: true });
  for (const { name, html } of manifest) {
    const main = name === 'aesir-toast' ? 'aesir-toaster' : name;
    copyFileSync(resolve(componentsRoot, name, `${main}.svelte`), resolve(root, 'svelte', `${name}.svelte.txt`));
    if (html.length) copyFileSync(resolve(elementsRoot, `${html[0].tag}.svelte`), resolve(root, 'html', `${name}.svelte.txt`));
  }
}

if (process.argv[1] === import.meta.filename) {
  const manifest = componentManifest();
  writeFileSync(resolve(staticRoot, 'exports/component-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(resolve(staticRoot, 'llms.txt'), llmsText(manifest));
  const markdownRoot = resolve(staticRoot, 'exports/components');
  rmSync(markdownRoot, { force: true, recursive: true });
  mkdirSync(markdownRoot, { recursive: true });
  for (const component of manifest) {
    writeFileSync(resolve(staticRoot, markdownPath(component.name)), componentMarkdown(component));
  }
  writeSourceExports(manifest);
  console.log('Wrote the component manifest, llms.txt, and component sources into the documentation assets.');
}
