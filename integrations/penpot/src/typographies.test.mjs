import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildTypographies, diffTypographies } from './typographies.mjs';

const global = JSON.parse(await readFile(new URL('../dist/AESIR/global.json', import.meta.url), 'utf8'));
const typographies = buildTypographies(global);
const find = (path, name) => typographies.find((typography) => typography.path === path && typography.name === name);

test('builds Penpot text styles from the typography tokens', () => {
  assert.deepEqual(find('Sans / xxs / Medium', 'Uppercase'), {
    path: 'Sans / xxs / Medium',
    name: 'Uppercase',
    fontId: 'gfont-inter',
    fontFamily: 'Inter',
    fontVariantId: '500',
    fontSize: '10.8',
    fontWeight: '500',
    fontStyle: 'normal',
    lineHeight: '1.4815',
    letterSpacing: '0.432',
    textTransform: 'uppercase'
  });
  assert.equal(find('Semantic / Heading', 'H1').lineHeight, '1.1');
  assert.equal(find('Mono / xs', 'Regular').fontVariantId, 'regular');
  assert.equal(find('Semantic', 'Code').fontId, 'gfont-geist-mono');
});

test('adds missing styles and updates drifted ones without deleting others', () => {
  const body = find('Semantic', 'Body');
  const remote = {
    a: { ...body, id: 'a', path: 'Semantic', letterSpacing: '0' },
    b: { ...find('Semantic', 'Code'), id: 'b' },
    c: { ...body, id: 'c', path: 'Custom', name: 'Hand made' }
  };
  const changes = diffTypographies(remote, typographies);

  assert.deepEqual(changes.find(({ type }) => type === 'mod-typography').typography, { ...body, id: 'a' });
  assert.equal(changes.filter(({ type }) => type === 'add-typography').length, typographies.length - 2);
  assert.equal(
    changes.some(({ typography }) => ['b', 'c'].includes(typography.id)),
    false
  );
});
