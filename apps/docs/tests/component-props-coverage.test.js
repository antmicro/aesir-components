import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { componentApiByRoute, componentApiForPlatform, componentApiSource } from '../src/lib/docs/component-api-data.js';

const componentsDir = '../../packages/aesir-svelte/src/components/';

const ignoredProps = {
  '*': ['class', 'style', 'id', 'role', 'tabindex', 'aria-label', 'aria-labelledby', 'aria-describedby'],
  'aesir-checkbox/aesir-checkbox.svelte': ['onclick'],
  'aesir-context-menu/context-menu-content.svelte': ['onclick'],
  'aesir-context-menu/context-menu-trigger.svelte': ['oncontextmenu'],
  'aesir-radio/aesir-radio.svelte': ['onclick', 'onchange'],
  'aesir-segmented-field/aesir-segmented-range-field.svelte': ['kind'],
  'aesir-switch/aesir-switch.svelte': ['onclick', 'onchange'],
  'aesir-toast/aesir-toaster.svelte': ['onmouseenter', 'onmouseleave', 'onfocusin', 'onfocusout'],
  'aesir-toggle/aesir-toggle.svelte': ['onclick'],
  'aesir-toggle-group/aesir-toggle-group-item.svelte': ['onclick', 'onfocus']
};

const balanced = (source, start, onChar) => {
  let depth = 0;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if ('{(['.includes(char)) depth++;
    if ('})]'.includes(char)) depth--;
    if (onChar(char, depth) === false || depth < 0) return;
  }
};

const destructuredProps = (source) => {
  const names = [];
  let entry = '';
  balanced(source, source.lastIndexOf('let {', source.indexOf('$props()')) + 5, (char, depth) => {
    if (depth < 0 || (depth === 0 && char === ',')) {
      names.push(entry.trim().match(/^['"]?([\w-]+)/)?.[1]);
      entry = '';
    } else entry += char;
  });
  return names.filter(Boolean);
};

const declaredProps = (source, typeName) => {
  const start = source.search(new RegExp(`\\btype ${typeName}\\b`));
  if (start < 0) return [];
  const names = [];
  let entry = '';
  balanced(source, start, (char, depth) => {
    if (depth === 0 && char === ';') return false;
    if (depth === 1 && (char === ';' || char === '\n')) {
      names.push(entry.trim().match(/^['"]?([\w-]+)['"]?\??:/)?.[1]);
      entry = '';
    } else if (depth === 1 && char !== '{') entry += char;
  });
  return names.filter(Boolean);
};

const componentProps = (file) => {
  const source = readFileSync(componentsDir + file, 'utf8');
  const typeName = source.match(/\}: (\w+) = \$props\(\)/)?.[1];
  const typesFile = componentsDir + file.replace(/[^/]+$/, 'types.ts');
  const typeSource = source + (existsSync(typesFile) ? readFileSync(typesFile, 'utf8') : '');
  return [...new Set([...destructuredProps(source), ...declaredProps(typeSource, typeName)])];
};

const documentedProps = ([route, title]) => {
  const groups = componentApiForPlatform(route, 'svelte');
  const group = title ? groups.find((entry) => entry.title === title) : groups[0];
  return group.rows.map((entry) => (typeof entry.name === 'string' ? entry.name : entry.name.value));
};

const componentFiles = readdirSync(componentsDir, { recursive: true })
  .filter((file) => file.endsWith('.svelte') && readFileSync(componentsDir + file, 'utf8').includes('$props()'))
  .sort();

const documented = componentFiles.filter(componentApiSource);

describe('component API tables match component props', () => {
  test('maps every documented component page to its source', () => {
    const covered = new Set(documented.map((file) => componentApiSource(file)[0]));
    expect(Object.keys(componentApiByRoute).filter((route) => route.startsWith('/docs/components/') && !covered.has(route))).toEqual([]);
  });

  test.each(documented)('%s', (file) => {
    const ignored = new Set([...ignoredProps['*'], ...(ignoredProps[file] ?? [])]);
    const props = componentProps(file);
    const rows = documentedProps(componentApiSource(file));

    expect({
      undocumented: props.filter((name) => !ignored.has(name) && !rows.includes(name)),
      unknown: rows.filter((name) => !props.includes(name))
    }).toEqual({ undocumented: [], unknown: [] });
  });
});
