import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { alternativeRoute, chartGuidance, componentGuidance } from '../../apps/docs/src/lib/docs/component-guidance.js';
import { componentManifest, componentMarkdown, llmsText } from './component-manifest.mjs';

const manifest = componentManifest();
const component = (name) => manifest.find((entry) => entry.name === name);
const row = (groups, name) => groups.flatMap((group) => group.rows).find((entry) => entry.name === name);

test('describes every component with the same shape', () => {
  for (const entry of manifest) {
    assert.deepEqual(Object.keys(entry), ['name', 'svelte', 'html', 'docs', 'api', 'tokens', 'guidance', 'examples']);
    assert.match(entry.svelte.import, /^@aesir\/svelte\/components\/aesir-/);
    assert.ok(entry.tokens.every((token) => token.startsWith('--ds-')));
    for (const { kind, type, flags } of [...entry.api.svelte, ...entry.api.html].flatMap((group) => group.rows)) {
      assert.ok(['prop', 'event', 'slot'].includes(kind) && typeof type === 'string' && Array.isArray(flags));
    }
  }
});

test('exports guidance for every component and chart on a real documentation route', () => {
  assert.deepEqual(
    manifest.map(({ name }) => name),
    Object.keys(componentGuidance).sort()
  );
  const text = llmsText(manifest);
  for (const { name, docs, guidance } of manifest) {
    assert.ok(existsSync(new URL(`../../apps/docs/src/routes${docs[0]}+page.svx`, import.meta.url)), name);
    const href = `exports/components/${name}.md`;
    assert.ok(text.includes(`[${name}](${href})`));
    for (const field of ['summary', 'useWhen', 'useInstead', 'composition', 'content', 'accessibility']) {
      assert.ok(guidance[field].length > 0, `${name}.${field}`);
    }
    assert.ok(text.includes(guidance.summary));
  }
  assert.deepEqual(component('aesir-chart').guidance.variants, chartGuidance);
  for (const [type, guidance] of Object.entries(chartGuidance)) {
    assert.ok(existsSync(new URL(`../../apps/docs/src/routes/docs/charts/${type}/+page.svx`, import.meta.url)));
    assert.ok(guidance.useWhen.every((rule) => text.includes(rule)));
  }
});

test('describes imports, allowed values, and design tokens', () => {
  const button = component('aesir-button');

  assert.deepEqual(button.svelte.exports, ['AesirButton']);
  assert.deepEqual(button.html, [{ tag: 'aesir-button', import: '@aesir/html/components/aesir-button' }]);
  assert.deepEqual(row(button.api.svelte, 'width'), {
    name: 'width',
    kind: 'prop',
    type: "'default' | 'full'",
    values: ['default', 'full'],
    default: "'default'",
    flags: [],
    description: 'Content width or full container width.'
  });
  assert.ok(button.tokens.includes('--ds-radius-lg'));
});

test('classifies events and slots for both platforms', () => {
  const { api } = component('aesir-accordion');

  assert.deepEqual([row(api.svelte, 'onValueChange').kind, row(api.svelte, 'itemContent').kind], ['event', 'slot']);
  assert.equal(row(api.html, 'value-change'), undefined);
  assert.equal(row(api.html, 'item-content'), undefined);
  assert.deepEqual(
    component('aesir-toast').html.map((element) => element.tag),
    ['aesir-toaster']
  );
  assert.deepEqual(component('aesir-select').api.html, []);
});

test('all components link to documented alternatives and export their live examples', () => {
  for (const entry of manifest) {
    for (const alternative of entry.guidance.useInstead) {
      assert.ok(component(alternative.component) && alternative.reason);
      assert.ok(existsSync(new URL(`../../apps/docs/src/routes${alternativeRoute(alternative)}+page.svx`, import.meta.url)));
    }
    assert.ok(entry.examples.length > 1, entry.name);
    const markdown = componentMarkdown(entry);
    for (const { caption, svelte, html } of entry.examples) {
      assert.match(caption, /`[^`]+`/);
      assert.ok(markdown.includes(svelte), entry.name);
      if (entry.html.length && !html) assert.match(caption, /Svelte only/i, `${entry.name}: ${caption}`);
      if (!entry.html.length) assert.equal(html, null);
      if (html) assert.ok(markdown.includes(html), entry.name);
    }
    assert.ok(markdown.indexOf('## Usage') < markdown.indexOf('## Examples'));
    assert.ok(markdown.indexOf('## Examples') < markdown.indexOf('## API Reference'));
    assert.ok(markdown.indexOf('### Accessibility') < markdown.indexOf('## Examples'));
  }
});
