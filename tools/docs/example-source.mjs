import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const trimExampleSource = (source) => source.trim();

const htmlStylePattern = /<style(?:\s[^>]*)?>[\s\S]*?<\/style>/i;
const svelteStylePattern = /<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi;

export const htmlExampleWithStyles = (htmlSource, svelteSource = '') => {
  const html = trimExampleSource(htmlSource);
  if (!svelteSource || htmlStylePattern.test(html)) return html;

  const styles = [...svelteSource.matchAll(svelteStylePattern)]
    .map((match) => match[1].trim().replace(/:global\(([^)]+)\)/g, '$1'))
    .filter(Boolean)
    .join('\n\n');

  return styles ? `${html}\n\n<style>\n${styles}\n</style>` : html;
};

const readExample = (title, caption, sveltePath, htmlPath) => {
  const svelte = trimExampleSource(readFileSync(sveltePath, 'utf8'));
  const path = htmlPath ?? sveltePath.replace(/\.svelte$/, '.html');
  const html = existsSync(path) ? htmlExampleWithStyles(readFileSync(path, 'utf8'), svelte) : null;
  return { title, caption, svelte, html };
};

export function readComponentExamples(route, docsSource, comparison) {
  const pageDirectory = resolve(docsSource, 'routes', route.slice(1));
  const page = readFileSync(resolve(pageDirectory, '+page.svx'), 'utf8');
  const imports = new Map(
    [...page.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+)\?example['"]/g)].map(([, name, path]) => [
      name,
      path.startsWith('$lib/') ? resolve(docsSource, path.replace('$lib/', 'lib/')) : resolve(pageDirectory, path)
    ])
  );
  const sample = /^## ([^\n]+)\n\n([^\n]+)\n\n<(DocsExample|ChartExample|SidebarSandbox)\b([^>]+)>/gm;
  const examples = [...page.matchAll(sample)].map(([, title, caption, viewer, attributes]) => {
    if (viewer === 'ChartExample') {
      const [type, variant] = attributes.match(/\bname="([^"]+)"/)[1].split('/');
      return readExample(title, caption, resolve(docsSource, 'routes/docs/charts', type, variant ? `${variant}-example.svelte` : 'example.svelte'));
    }
    const source = attributes.match(/\bsource=\{(\w+)\}/)?.[1] ?? (attributes.includes('{source}') && 'source');
    const htmlSource = attributes.match(/\bhtmlSource=\{(\w+)\}/)?.[1] ?? (attributes.includes('{htmlSource}') && 'htmlSource');
    return readExample(title, caption, imports.get(source), imports.get(htmlSource));
  });

  if (comparison) {
    const base = resolve(docsSource, 'lib/components/docs/examples', comparison.file);
    examples.push({ ...readExample(comparison.title, comparison.caption, `${base}.svelte`, `${base}.html`), section: 'usage' });
  }
  return examples;
}
