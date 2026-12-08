import '../../dist/aesir-html.min.js';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => document.body.replaceChildren());

describe('HTML overlay contracts', () => {
  test('opening another non-modal context menu closes the previous instance', async () => {
    await mount(
      `<div style="display: flex; gap: 24rem">
        <aesir-context-menu modal="false" style="display: inline-block" label="First actions" items='[{"label":"Copy","value":"copy"}]'>
          <button type="button">First surface</button>
        </aesir-context-menu>
        <aesir-context-menu modal="false" style="display: inline-block" label="Second actions" items='[{"label":"Inspect","value":"inspect"}]'>
          <button type="button">Second surface</button>
        </aesir-context-menu>
      </div>`
    );
    const [firstMenu, secondMenu] = document.querySelectorAll('aesir-context-menu');

    await page.getByRole('button', { name: 'First surface' }).click({ button: 'right' });
    expect(firstMenu.open).toBe(true);
    await page.getByRole('button', { name: 'Second surface' }).click({ button: 'right' });

    expect(firstMenu.open).toBe(false);
    expect(secondMenu.open).toBe(true);
    await expect.element(page.getByRole('menu', { name: 'Second actions' })).toBeInTheDocument();
  });

  test.each(['aesir-context-menu', 'aesir-dropdown'])('%s blocks the background and consumes the dismissal click by default', async (tag) => {
    await mount(
      `<${tag} style="display: inline-block" label="Actions" items='[{"label":"Inspect","value":"inspect"}]'>
        <button type="button">Menu trigger</button>
      </${tag}>
      <button type="button" style="margin-left: 16rem">Outside</button>
      <output aria-label="Outside clicks">0</output>`
    );
    const host = document.querySelector(tag);
    const trigger = page.getByRole('button', { name: 'Menu trigger' });
    const outside = page.getByRole('button', { name: 'Outside' });
    const output = page.getByRole('status', { name: 'Outside clicks' });
    let outsideClicks = 0;
    outside.element().addEventListener('click', () => (output.element().textContent = String(++outsideClicks)));

    await trigger.click(tag === 'aesir-context-menu' ? { button: 'right' } : {});
    const menu = page.getByRole('menu', { name: 'Actions' });
    await expect.element(menu).toBeInTheDocument();
    const inspect = page.getByRole('menuitem', { name: 'Inspect' });
    await expect.poll(() => host.shadowRoot.activeElement).toBe(inspect.element());
    expect(document.documentElement.style.overflow).toBe('hidden');
    await userEvent.keyboard('{Tab}{Shift>}{Tab}{/Shift}');
    await expect.poll(() => host.shadowRoot.activeElement).toBe(inspect.element());
    outside.element().focus();
    await expect.poll(() => host.shadowRoot.activeElement).toBe(inspect.element());

    const rect = outside.element().getBoundingClientRect();
    const position = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const backdrop = page.elementLocator(host.shadowRoot.querySelector('[data-aesir-menu-backdrop]'));
    await backdrop.click({ button: 'right', position: { ...position } });
    expect(host.open).toBe(true);
    await expect.element(output).toHaveTextContent('0');
    await backdrop.click({ position: { ...position } });

    await expect.poll(() => host.open).toBe(false);
    await expect.element(menu).not.toBeInTheDocument();
    await expect.element(output).toHaveTextContent('0');
    await expect.element(trigger).toHaveFocus();
    expect(host.shadowRoot.querySelector('[data-aesir-menu-backdrop]')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    await outside.click();
    await expect.element(output).toHaveTextContent('1');
  });

  test('context menu exposes nested items with the same keyboard model as Svelte', async () => {
    await mount(
      `<aesir-context-menu label="Requirement actions" items='[{"label":"Status","value":"status","items":[{"label":"Done","value":"done"},{"label":"Todo","value":"todo"}]}]'>
        <button type="button">Requirement</button>
      </aesir-context-menu>`
    );

    const contextMenu = document.querySelector('aesir-context-menu');
    const status = page.getByRole('menuitem', { name: 'Status' });
    await page.getByRole('button', { name: 'Requirement' }).click({ button: 'right' });
    expect(contextMenu.shadowRoot.activeElement).toBe(status.element());
    await userEvent.keyboard('{ArrowRight}');

    await expect.element(page.getByRole('menu', { name: 'Status' })).toBeInTheDocument();
    await expect.poll(() => contextMenu.shadowRoot.activeElement).toBe(page.getByRole('menuitem', { name: 'Done' }).element());
  });

  test('tooltip stays above page layers stacked over the trigger context', async () => {
    await mount(`
      <div style="position: relative; z-index: 1; padding-top: 80px">
        <aesir-tooltip content="Resolve thread" placement="top" delay="0"><button type="button">Resolve</button></aesir-tooltip>
      </div>
      <div style="position: fixed; inset: 0 0 auto; height: 108px; z-index: 2; background: white"></div>
    `);

    await page.getByRole('button', { name: 'Resolve' }).hover();
    const tooltip = page.getByRole('tooltip');
    await expect.element(tooltip).toBeVisible();

    await expect.element(tooltip).toHaveAttribute('data-positioned');

    // Tooltips ignore the pointer; let hit-testing see it to check what is painted on top.
    tooltip.element().style.pointerEvents = 'auto';
    const rect = tooltip.element().getBoundingClientRect();
    expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)).toBe(document.querySelector('aesir-tooltip'));
  });

  test('open dropdown and popover panels stay above page layers stacked over their triggers', async () => {
    await mount(`
      <div style="position: sticky; top: 0; z-index: 1">
        <aesir-dropdown label="Sort" modal="false" items='[{"label":"Flake rate","value":"flake"}]'><button type="button">Sort</button></aesir-dropdown>
        <aesir-popover modal="false"><button type="button">Suite</button><div slot="content">Suite filter</div></aesir-popover>
      </div>
      <div style="position: relative; z-index: 2; height: 400px; background: white"></div>
    `);

    for (const [tag, name, panel] of [
      ['aesir-dropdown', 'Sort', () => page.getByRole('menuitem', { name: 'Flake rate' })],
      ['aesir-popover', 'Suite', () => page.getByText('Suite filter')]
    ]) {
      await page.getByRole('button', { name }).click();
      await expect.element(panel()).toBeVisible();
      const rect = panel().element().getBoundingClientRect();
      expect(document.querySelector(tag).contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))).toBe(true);
      await userEvent.keyboard('{Escape}');
    }
  });

  test.each(['aesir-context-menu', 'aesir-dropdown'])('modal %s and its backdrop stay above page layers stacked over the trigger', async (tag) => {
    await mount(`
      <div style="position: sticky; top: 0; z-index: 1">
        <${tag} style="display: inline-block" label="Actions" items='[{"label":"Inspect","value":"inspect"}]'><button type="button">Menu trigger</button></${tag}>
      </div>
      <div id="layer" style="position: relative; z-index: 2; height: 400px; background: white"></div>
    `);
    const host = document.querySelector(tag);

    await page.getByRole('button', { name: 'Menu trigger' }).click(tag === 'aesir-context-menu' ? { button: 'right' } : {});
    const item = page.getByRole('menuitem', { name: 'Inspect' });
    await expect.element(item).toBeVisible();
    const rect = item.element().getBoundingClientRect();
    expect(item.element().contains(host.shadowRoot.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))).toBe(true);
    const layer = document.getElementById('layer').getBoundingClientRect();
    expect(host.shadowRoot.elementFromPoint(layer.right - 8, layer.bottom - 8)).toBe(host.shadowRoot.querySelector('[data-aesir-menu-backdrop]'));
  });

  test('dialog opened over an open popover paints above it', async () => {
    await mount(`
      <aesir-popover modal="false"><button type="button">Suite</button><div slot="content">Suite filter</div></aesir-popover>
      <aesir-dialog title="Settings"><p>Dialog body</p></aesir-dialog>
    `);

    await page.getByRole('button', { name: 'Suite' }).click();
    const panel = page.getByText('Suite filter');
    await expect.element(panel).toBeVisible();
    document.querySelector('aesir-dialog').open = true;
    await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    const rect = panel.element().getBoundingClientRect();
    expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)).toBe(document.querySelector('aesir-dialog'));
  });

  test('toast shown while a dialog is open paints above the dialog', async () => {
    await mount(`
      <aesir-toaster></aesir-toaster>
      <aesir-dialog open title="Settings"><p>Dialog body</p></aesir-dialog>
    `);

    await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    globalThis.Aesir.toast({ title: 'Saved' });
    const toaster = document.querySelector('aesir-toaster');
    await expect.poll(() => toaster.shadowRoot.querySelector('.aesir-toast')).toBeTruthy();
    const center = () => {
      const rect = toaster.shadowRoot.querySelector('.aesir-toast').getBoundingClientRect();
      return document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    await expect.poll(center).toBe(toaster);
  });

  test('closed overlay triggers stay below page layers such as drawers', async () => {
    await mount(`
      <aesir-dropdown label="Metric"><button type="button">Metric</button></aesir-dropdown>
      <aesir-popover><button type="button">Details</button><div slot="content">Details</div></aesir-popover>
      <aesir-tooltip content="Help"><button type="button">Help</button></aesir-tooltip>
      <div id="layer" style="position: fixed; inset: 0; z-index: 20; background: black"></div>
    `);

    for (const name of ['Metric', 'Details', 'Help']) {
      const rect = page.getByRole('button', { name }).element().getBoundingClientRect();
      expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.id).toBe('layer');
    }
  });

  test('open mobile sidebar drawer paints above page layers', async () => {
    await page.viewport(375, 812);
    // Apps pin the sidebar as a sticky header on small screens, which gives it its own stacking context.
    const pageStyle = document.createElement('style');
    pageStyle.textContent = 'aesir-sidebar { position: sticky; top: 0; z-index: 20; }';
    document.head.append(pageStyle);
    await mount(`
      <aesir-sidebar open items='[{"label":"Home","value":"home"}]'></aesir-sidebar>
      <div id="layer" style="position: fixed; inset: 0; z-index: 45; background: black"></div>
    `);

    const sidebar = document.querySelector('aesir-sidebar');
    const drawer = sidebar.shadowRoot.querySelector('[role="dialog"]');
    await expect.poll(() => drawer.getBoundingClientRect().width).toBeGreaterThan(0);
    const rect = drawer.getBoundingClientRect();
    expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)).toBe(sidebar);
    pageStyle.remove();
    await page.viewport(1280, 720);
  });

  test('dropdown opened inside a dialog paints above the dialog', async () => {
    await mount(`
      <aesir-dialog open title="Settings">
        <aesir-dropdown label="Row actions" items='[{"label":"Edit","value":"edit"}]'><button type="button">Actions</button></aesir-dropdown>
      </aesir-dialog>
    `);

    await page.getByRole('button', { name: 'Actions' }).click();
    const item = page.getByRole('menuitem', { name: 'Edit' });
    await expect.element(item).toBeVisible();
    const rect = item.element().getBoundingClientRect();
    const hit = item
      .element()
      .getRootNode()
      .elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(item.element() === hit || item.element().contains(hit)).toBe(true);
  });

  test('popover exposes trigger state, closes with Escape, and restores focus', async () => {
    await mount(
      `<aesir-popover>
        <button type="button">Open details</button>
        <div slot="content"><p>Deployment details</p><button type="button">Next step</button></div>
      </aesir-popover>`
    );
    const popover = document.querySelector('aesir-popover');
    const trigger = page.getByRole('button', { name: 'Open details' });

    await trigger.click();
    expect(popover.open).toBe(true);
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect.element(page.getByText('Deployment details', { exact: true })).toBeInTheDocument();
    page.getByRole('button', { name: 'Next step' }).element().focus();
    await userEvent.keyboard('{Escape}');

    expect(popover.open).toBe(false);
    await expect.element(trigger).toHaveFocus();
  });

  test('drawer renders slotted regions and closes with Escape', async () => {
    await mount(
      `<button type="button" id="open-drawer">Open navigation</button>
      <aesir-drawer label="Navigation" has-header has-footer>
        <strong slot="header">Workspace</strong>
        <a href="#projects">Projects</a>
        <button slot="footer" type="button">Sign out</button>
      </aesir-drawer>`
    );
    const drawer = document.querySelector('aesir-drawer');
    const trigger = page.getByRole('button', { name: 'Open navigation' });
    trigger.element().addEventListener('click', () => (drawer.open = true));

    await trigger.click();
    await expect.element(page.getByRole('dialog', { name: 'Navigation' })).toBeInTheDocument();
    await expect.element(page.getByText('Workspace', { exact: true })).toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: 'Projects' })).toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    expect(drawer.open).toBe(false);
    await expect.element(trigger).toHaveFocus();
  });
});
