import '../../dist/aesir-html.min.js';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => {
  document.body.replaceChildren();
});

const deepActive = () => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
};
const openLayers = (host) => [...host.shadowRoot.querySelectorAll(':popover-open')].filter((node) => !node.hasAttribute('data-aesir-menu-backdrop'));
const options = `options='[{"label":"Warsaw","value":"warsaw"},{"label":"Prague","value":"prague"}]'`;
const commandGroups = `groups='[{"label":"Actions","items":[{"id":"deploy","label":"Deploy"},{"id":"theme","label":"Change theme","groups":[{"label":"Themes","items":[{"id":"dark","label":"Dark"}]}]}]}]'`;

async function openDialog(content) {
  await mount(`<aesir-dialog title="Settings">${content}</aesir-dialog>`);
  const dialog = document.querySelector('aesir-dialog');
  dialog.open = true;
  await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  return dialog;
}

describe('overlay focus and Escape', () => {
  test.each([
    ['aesir-autocomplete-box', `<aesir-autocomplete-box label="City" ${options}></aesir-autocomplete-box>`],
    ['aesir-tag-input', `<aesir-tag-input label="City" ${options}></aesir-tag-input>`]
  ])('Escape in an open %s list inside a dialog closes only the list', async (tag, markup) => {
    const dialog = await openDialog(markup);
    const host = document.querySelector(tag);
    await page.getByRole('combobox', { name: 'City' }).click();
    await expect.poll(() => openLayers(host).length).toBe(1);

    await userEvent.keyboard('{Escape}');
    await expect.poll(() => openLayers(host).length).toBe(0);
    expect(dialog.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog.open).toBe(false);
  });

  test('Escape on a status bar tooltip inside a dialog closes only the tooltip', async () => {
    const items = JSON.stringify(Array.from({ length: 6 }, (_, index) => ({ id: `day-${index}`, label: `Day ${index}`, status: 'operational' })));
    const dialog = await openDialog(`<aesir-status-bar label="API" items='${items}'></aesir-status-bar>`);
    const bar = document.querySelector('aesir-status-bar');
    const tooltip = () => bar.shadowRoot.querySelector('[role="tooltip"]')?.dataset.state;
    await userEvent.hover(bar.shadowRoot.querySelectorAll('.aesir-status-bar__segment')[2]);
    await expect.poll(tooltip).toBe('open');

    await userEvent.keyboard('{Escape}');
    await expect.poll(tooltip).not.toBe('open');
    expect(dialog.open).toBe(true);
  });

  test('Escape on a command menu subpage goes back, also with focus outside the search input', async () => {
    await mount(`<aesir-command-menu ${commandGroups}></aesir-command-menu>`);
    const menu = document.querySelector('aesir-command-menu');
    menu.open = true;
    await page.getByRole('option', { name: 'Change theme' }).click();
    await expect.element(page.getByRole('option', { name: 'Dark' })).toBeVisible();

    await userEvent.keyboard('{Tab}');
    expect(deepActive()).not.toBe(menu.shadowRoot.querySelector('input'));
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('option', { name: 'Deploy' })).toBeVisible();
    expect(menu.open).toBe(true);
  });

  test('a command menu opened over a dialog returns focus into the dialog', async () => {
    const dialog = await openDialog(`<button type="button" id="inside">Inside</button><aesir-command-menu ${commandGroups}></aesir-command-menu>`);
    const menu = document.querySelector('aesir-command-menu');
    document.getElementById('inside').focus();
    menu.open = true;
    await expect.poll(() => deepActive()).toBe(menu.shadowRoot.querySelector('input'));

    await userEvent.keyboard('{Escape}');
    await expect.poll(() => menu.open).toBe(false);
    expect(dialog.open).toBe(true);
    await expect.poll(() => document.activeElement?.id).toBe('inside');
  });

  test('a dialog opened from a nested modal returns focus to its opener inside that modal', async () => {
    await mount(`
      <aesir-drawer label="Navigation"><aesir-button id="opener">Open settings</aesir-button></aesir-drawer>
      <aesir-dialog title="Settings"><button type="button">Inside</button></aesir-dialog>
    `);
    const [drawer, dialog, opener] = [document.querySelector('aesir-drawer'), document.querySelector('aesir-dialog'), document.getElementById('opener')];
    opener.addEventListener('click', () => (dialog.open = true));
    drawer.open = true;
    await expect.element(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    await page.getByRole('button', { name: 'Open settings' }).click();
    await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.poll(() => dialog.open).toBe(false);
    expect(drawer.open).toBe(true);
    await expect.poll(deepActive).toBe(opener.shadowRoot.querySelector('button'));
  });
});

describe('Tab out of floating panels', () => {
  const menus = `menus='[{"label":"File","value":"file","items":[{"label":"New file","value":"new"},{"label":"Open recent","value":"open"},{"label":"Rename","value":"rename"}]},{"label":"Edit","value":"edit","items":[{"label":"Undo","value":"undo"}]}]'`;
  const panels = [
    {
      tag: 'aesir-popover',
      markup: `<aesir-popover modal="false"><button type="button">Trigger</button><div slot="content"><button type="button">First</button><button type="button">Last</button></div></aesir-popover>`,
      open: () => page.getByRole('button', { name: 'Trigger' }).click(),
      last: () => page.getByRole('button', { name: 'Last' }).element()
    },
    {
      tag: 'aesir-date-picker',
      markup: `<aesir-date-picker label="Release date" value="2026-09-15"></aesir-date-picker>`,
      open: () => page.getByRole('button', { name: /Release date/ }).click()
    },
    {
      tag: 'aesir-menubar',
      markup: `<aesir-menubar label="Application menu" ${menus}></aesir-menubar>`,
      open: () => page.getByRole('menuitem', { name: 'File' }).click()
    }
  ];

  test.each(panels)('Tab past $tag continues after its trigger and closes it', async (panel) => {
    await mount(`<button type="button">Before</button>${panel.markup}<button type="button">After</button>`);
    const host = document.querySelector(panel.tag);
    await panel.open();
    await expect.poll(() => openLayers(host).length).toBe(1);
    const content = openLayers(host)[0];
    const inPanel = () => content.contains(deepActive()) || Boolean(host.querySelector('[slot="content"]')?.contains(deepActive()));
    panel.last?.().focus();
    await expect.poll(inPanel).toBe(true);

    for (let index = 0; index < 30 && inPanel(); index++) await userEvent.keyboard('{Tab}');
    expect(deepActive()?.textContent?.trim()).toBe('After');
    await expect.poll(() => openLayers(host).length).toBe(0);
  });

  test('Shift+Tab from the first control of a popover returns to its trigger', async () => {
    await mount(`<button type="button">Before</button>${panels[0].markup}`);
    await panels[0].open();
    page.getByRole('button', { name: 'First' }).element().focus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(deepActive()?.textContent?.trim()).toBe('Trigger');
  });
});

test('Home, End and typeahead move focus in an open menubar menu', async () => {
  await mount(
    `<aesir-menubar label="Application menu" menus='[{"label":"File","value":"file","items":[{"label":"New file","value":"new"},{"label":"Open recent","value":"open"},{"label":"Rename","value":"rename"}]}]'></aesir-menubar>`
  );
  await page.getByRole('menuitem', { name: 'File' }).click();
  await expect.element(page.getByRole('menuitem', { name: 'New file' })).toBeVisible();
  page.getByRole('menuitem', { name: 'New file' }).element().focus();
  const focused = () => deepActive()?.textContent?.trim();

  await userEvent.keyboard('{End}');
  expect(focused()).toBe('Rename');
  await userEvent.keyboard('{Home}');
  expect(focused()).toBe('New file');
  await userEvent.keyboard('o');
  expect(focused()).toBe('Open recent');
});
