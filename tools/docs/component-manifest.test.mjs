import assert from 'node:assert/strict';
import test from 'node:test';
import { componentManifest } from './component-manifest.mjs';

const manifest = componentManifest();
const component = (name) => manifest.find((entry) => entry.name === name);
const row = (groups, name) => groups.flatMap((group) => group.rows).find((entry) => entry.name === name);

test('describes every component with the same shape', () => {
  for (const entry of manifest) {
    assert.deepEqual(Object.keys(entry), ['name', 'svelte', 'html', 'docs', 'api', 'tokens']);
    assert.match(entry.svelte.import, /^@aesir\/svelte\/components\/aesir-/);
    assert.ok(entry.tokens.every((token) => token.startsWith('--ds-')));
    for (const { kind, type, flags } of [...entry.api.svelte, ...entry.api.html].flatMap((group) => group.rows)) {
      assert.ok(['prop', 'event', 'slot'].includes(kind) && typeof type === 'string' && Array.isArray(flags));
    }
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
  assert.deepEqual([row(api.html, 'value-change').kind, row(api.html, 'item-content').kind], ['event', 'slot']);
  assert.deepEqual(
    component('aesir-toast').html.map((element) => element.tag),
    ['aesir-toaster']
  );
  assert.deepEqual(component('aesir-select').api.html, []);
});
