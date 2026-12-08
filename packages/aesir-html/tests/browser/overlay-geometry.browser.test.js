import '../../dist/aesir-html.min.js';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(async () => {
  document.body.replaceChildren();
  await page.viewport(1280, 720);
});

const openLayers = (host) => [...host.shadowRoot.querySelectorAll(':popover-open')].filter((node) => !node.hasAttribute('data-aesir-menu-backdrop'));
const inViewport = (element) => {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;
};

describe('floating panel geometry', () => {
  test.each(['aesir-dropdown', 'aesir-context-menu'])('%s submenu stays inside a phone viewport', async (tag) => {
    await page.viewport(375, 667);
    const items = `items='[{"label":"Inspect","value":"inspect"},{"label":"Status","value":"status","items":[{"label":"Done and archived","value":"done"},{"label":"Blocked","value":"blocked"}]}]'`;
    await mount(`<div style="position: fixed; top: 4px; right: 4px"><${tag} label="Actions" ${items}><button type="button">Trigger</button></${tag}></div>`);
    const trigger = page.getByRole('button', { name: 'Trigger' });
    await (tag === 'aesir-context-menu' ? trigger.click({ button: 'right' }) : trigger.click());
    await page.getByRole('menuitem', { name: 'Status' }).click();
    const blocked = page.getByRole('menuitem', { name: 'Blocked' });
    await expect.element(blocked).toBeVisible();

    await expect.poll(() => inViewport(blocked.element().closest('[role="menu"]'))).toBe(true);
  });

  test('a popover taller than a phone viewport scrolls its content', async () => {
    await page.viewport(375, 667);
    await mount(
      `<div style="position: fixed; bottom: 200px; left: 20px"><aesir-popover><button type="button">Trigger</button><div slot="content">${'<p>Line of popover content</p>'.repeat(20)}<button type="button">Last</button></div></aesir-popover></div>`
    );
    const host = document.querySelector('aesir-popover');
    await page.getByRole('button', { name: 'Trigger' }).click();
    await expect.poll(() => openLayers(host).length).toBe(1);
    const panel = openLayers(host)[0];

    await expect.poll(() => inViewport(panel)).toBe(true);
    panel.scrollTop = panel.scrollHeight;
    await expect.poll(() => inViewport(page.getByRole('button', { name: 'Last' }).element())).toBe(true);
  });

  test('a combobox list opened with ArrowUp shows its highlighted last option', async () => {
    const options = JSON.stringify(Array.from({ length: 12 }, (_, index) => ({ label: `City ${index + 1}`, value: `city-${index + 1}` })));
    await mount(`<aesir-autocomplete-box label="City" options='${options}'></aesir-autocomplete-box>`);
    const host = document.querySelector('aesir-autocomplete-box');
    await page.getByRole('combobox', { name: 'City' }).click();
    await expect.poll(() => openLayers(host).length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openLayers(host).length).toBe(0);
    await userEvent.keyboard('{ArrowUp}');
    await expect.poll(() => openLayers(host).length).toBe(1);

    const list = openLayers(host)[0];
    const active = () => host.shadowRoot.getElementById(host.shadowRoot.querySelector('[role="combobox"]').getAttribute('aria-activedescendant'));
    await expect.poll(() => active()?.textContent.trim()).toBe('City 12');
    await expect.poll(() => active().getBoundingClientRect().bottom <= list.getBoundingClientRect().bottom + 1).toBe(true);
  });
});
