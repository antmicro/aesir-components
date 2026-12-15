import { readFileSync } from 'node:fs';
import { componentDocsRoute, componentGuidance, chartGuidance } from '../src/lib/docs/component-guidance.js';
import { JSDOM } from 'jsdom';
import { describe, expect, test } from 'vitest';
import { htmlExampleWithStyles, readComponentExamples, trimExampleSource } from '../../../tools/docs/example-source.mjs';

describe('documentation example sources', () => {
  const routes = new Set([...Object.keys(componentGuidance).map(componentDocsRoute), ...Object.keys(chartGuidance).map((type) => `/docs/charts/${type}/`)]);
  test.each([...routes])('%s exports every visible code example with the correct platforms', (route) => {
    const source = readFileSync(`src/routes${route}+page.svx`, 'utf8');
    const page = source.replace(/^```[^\n]*\n[\s\S]*?^```$/gm, '');
    const examples = readComponentExamples(route, 'src');
    expect(examples.length).toBe([...page.matchAll(/<(?:DocsExample|ChartExample|SidebarSandbox)\b/g)].length);
    expect(examples.length).toBeGreaterThan(0);
    for (const example of examples) {
      const svelteOnly = /^platforms:\s*svelte\s*$/m.test(source) || /Svelte only/i.test(example.caption);
      expect(Boolean(example.html), example.title).toBe(!svelteOnly);
    }
  });

  test('removes display-only leading and trailing whitespace', () => {
    expect(trimExampleSource('\n<button>Save</button>\n')).toBe('<button>Save</button>');
  });

  test('adds the matching Svelte example CSS to HTML examples', () => {
    const html = '<div class="example"></div>';
    const svelte = '<div class="example"></div><style>.example :global(svg) { color: red; }</style>';

    expect(htmlExampleWithStyles(html, svelte)).toContain('<style>\n.example svg { color: red; }\n</style>');
  });

  test('keeps explicit HTML-specific styles instead of duplicating Svelte styles', () => {
    const html = '<div></div>\n<style>div { display: grid; }</style>';
    expect(htmlExampleWithStyles(html, '<style>div { display: flex; }</style>')).toBe(html);
  });

  test('the package-manager example updates the HTML command using the selected tab', () => {
    const source = readFileSync('src/lib/components/docs/examples/snippet-example.html', 'utf8');
    const { window } = new JSDOM(source, { runScripts: 'dangerously' });
    const picker = window.document.querySelector('aesir-tabs');
    picker.dispatchEvent(new window.CustomEvent('change', { detail: { value: 'pnpm' } }));
    expect(window.document.querySelector('aesir-snippet').text).toBe('pnpm add @aesir/svelte');
    window.close();
  });
});
