import assert from 'node:assert/strict';
import { test } from 'vitest';
import { JSDOM } from 'jsdom';
import { parse } from 'svelte/compiler';
import { componentManifest } from '../../../tools/docs/component-manifest.mjs';

function componentNodes(node, name) {
  if (!node || typeof node !== 'object') return [];
  const children = Object.values(node).flatMap((child) => componentNodes(child, name));
  return node.type === 'Component' && node.name === name ? [node, ...children] : children;
}

const { document } = new JSDOM('').window;
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function htmlNodes(source, name) {
  const template = document.createElement('template');
  template.innerHTML = source;
  return [...template.content.querySelectorAll(name)].map((el) => {
    const id = escapeRegExp(el.id);
    const lookup = id && `document\\.(?:getElementById\\(['"]${id}['"]\\)|querySelector\\(['"]#${id}['"]\\))`;
    const targets = lookup ? [lookup, ...Array.from(source.matchAll(new RegExp(`(?:const|let) (\\w+) = ${lookup}`, 'g')), (match) => match[1])] : [];
    return { attributes: [...el.attributes].map(({ name, value }) => ({ name, value: value ? [{ data: value }] : true })), targets, el };
  });
}

// These options change through the component's own trigger, or an equivalent HTML alias.
const interaction = {
  'aesir-animate.html.once.false': 'aesir-animate[repeat]',
  'aesir-context-menu.html.open.true': 'aesir-context-menu[items] > :is(button, aesir-button, div)',
  'aesir-dropdown.html.open.true': 'aesir-dropdown[items] > aesir-button',
  'aesir-popover.html.open.true': 'aesir-popover > aesir-button',
  'aesir-navbar.html.mobile-open.true': 'aesir-navbar[items]',
  'aesir-table.html.show-header.false': 'aesir-table[hide-header]'
};

function coversValue(node, row, value, source, component, platform) {
  const key = `${component}.${platform}.${row.name}.${value}`;
  if (interaction[key] && (node.el?.matches(interaction[key]) || node.el?.querySelector(interaction[key]))) return true;
  if (node.targets?.length && typeof value === 'boolean') {
    const prop = row.name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
    const target = `(?:${node.targets.join('|')})\\.${prop}`;
    if (new RegExp(`${target}\\s*=\\s*(?:${value}\\b|!\\s*${target}\\b)`).test(source)) return true;
  }
  const attribute = node.attributes.find((entry) => entry.name === row.name);
  if (!attribute) return String(value) === row.default?.replace(/^'|'$/g, '');
  if (attribute.type === 'BindDirective') return typeof value === 'boolean';
  if (attribute.value === true) return value === true;
  const [part] = [attribute.value].flat();
  if (typeof value === 'boolean' && part.expression?.type === 'Identifier') {
    const id = escapeRegExp(part.expression.name);
    if (new RegExp(`bind:checked=\\{${id}\\}|${id}\\s*=\\s*!${id}\\b|${id}\\s*=\\s*(?:\\$state\\()?${value}\\b`).test(source)) return true;
  }
  if (node.el && component === 'aesir-avatar' && row.name === 'gradient') return value === true && part.data === 'true';
  if (node.el && row.name === 'modal' && ['aesir-context-menu', 'aesir-popover'].includes(component)) return part.data === String(value);
  return (part.expression?.value ?? part.data) === value;
}

for (const component of componentManifest()) {
  test(`${component.name} examples cover enumerated values and boolean states`, () => {
    const missing = [];
    for (const [platform, groups] of Object.entries(component.api)) {
      const sources = component.examples.map((example) => example[platform]).filter(Boolean);
      for (const group of groups) {
        const primary = component.name
          .split('-')
          .map((part) => part[0].toUpperCase() + part.slice(1))
          .join('');
        const names = group.title.split(' / ').filter((name) => component.svelte.exports.includes(name));
        if (!names.length) names.push(component.svelte.exports.includes(primary) ? primary : component.svelte.exports[0]);
        const demos = sources.map((source) => {
          if (platform === 'html') return { source, nodes: htmlNodes(source, component.html[0].tag) };
          const { fragment } = parse(source, { modern: true });
          return { source, nodes: names.flatMap((name) => componentNodes(fragment, name)) };
        });
        for (const row of group.rows) {
          for (const value of row.values ?? (row.type === 'boolean' ? [true, false] : [])) {
            if (group.title === 'AccordionItem' && row.name === 'disabled') {
              const found = demos.some(({ nodes, source }) =>
                platform === 'html'
                  ? nodes.some(({ el }) => JSON.parse(el.getAttribute('items') || '[]').some((item) => Boolean(item.disabled) === value))
                  : [...source.matchAll(/\{\s*value:\s*'[^']+',\s*title:[^{}]*\}/g)].some(([item]) => /\bdisabled:\s*true\b/.test(item) === value)
              );
              if (!found) missing.push(`${platform} AccordionItem disabled=${value}`);
              continue;
            }
            if (group.title === 'Toast Options' && row.name === 'variant') {
              const method = value === 'destructive' ? 'error' : value;
              const call = value === 'default' ? /\btoast\(\{/ : new RegExp(`\\btoast\\.${method}\\(`);
              if (sources.some((code) => call.test(code))) continue;
            }
            if (!demos.some(({ source, nodes }) => nodes.some((node) => coversValue(node, row, value, source, component.name, platform))))
              missing.push(`${platform} ${group.title} ${row.name}=${value}`);
          }
        }
      }
    }
    assert.deepEqual(missing, [], missing.join('; '));
  });
}
