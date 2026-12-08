import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

const menuItems = `items='[{"label":"Inspect","value":"inspect"}]'`;

// Each overlay opens from inside a container that clips, transforms and stacks below later page layers.
const overlays = [
  {
    tag: 'aesir-tooltip',
    markup: `<aesir-tooltip content="An unclean pipeline has at least one test that fails and then passes in a later run." delay="0"><button type="button">Tooltip trigger</button></aesir-tooltip>`,
    open: () => page.getByRole('button', { name: 'Tooltip trigger' }).hover()
  },
  {
    tag: 'aesir-dropdown',
    modal: true,
    markup: `<aesir-dropdown label="Actions" ${menuItems}><button type="button">Dropdown trigger</button></aesir-dropdown>`,
    open: () => page.getByRole('button', { name: 'Dropdown trigger' }).click(),
    use: (host) => expectEvent(host, 'select', () => page.getByRole('menuitem', { name: 'Inspect' }).click())
  },
  {
    tag: 'aesir-dropdown',
    name: 'non-modal aesir-dropdown',
    markup: `<aesir-dropdown label="Actions" modal="false" ${menuItems}><button type="button">Dropdown trigger</button></aesir-dropdown>`,
    open: () => page.getByRole('button', { name: 'Dropdown trigger' }).click(),
    use: (host) => expectEvent(host, 'select', () => page.getByRole('menuitem', { name: 'Inspect' }).click())
  },
  {
    tag: 'aesir-popover',
    modal: true,
    markup: `<aesir-popover><button type="button">Popover trigger</button><div slot="content"><button type="button">Popover action</button></div></aesir-popover>`,
    open: () => page.getByRole('button', { name: 'Popover trigger' }).click(),
    use: () => expectClick(page.getByRole('button', { name: 'Popover action' }))
  },
  {
    tag: 'aesir-context-menu',
    modal: true,
    markup: `<aesir-context-menu label="Actions" ${menuItems}><button type="button">Context trigger</button></aesir-context-menu>`,
    open: () => page.getByRole('button', { name: 'Context trigger' }).click({ button: 'right' }),
    use: (host) => expectEvent(host, 'select', () => page.getByRole('menuitem', { name: 'Inspect' }).click())
  },
  {
    tag: 'aesir-autocomplete-box',
    markup: `<aesir-autocomplete-box label="City" options='[{"label":"Warsaw","value":"warsaw"},{"label":"Prague","value":"prague"}]'></aesir-autocomplete-box>`,
    open: () => page.getByRole('combobox', { name: 'City' }).click(),
    use: async (host) => {
      await page.getByRole('option', { name: 'Prague' }).click();
      expect(host.value).toBe('prague');
    }
  },
  {
    tag: 'aesir-date-picker',
    markup: `<aesir-date-picker label="Release date" value="2026-09-15"></aesir-date-picker>`,
    open: () => page.getByRole('button', { name: /Release date/ }).click(),
    use: async (host) => {
      await page.getByRole('button', { name: 'Wednesday, September 16, 2026' }).click();
      expect(host.value).toBe('2026-09-16');
    }
  },
  {
    tag: 'aesir-menubar',
    markup: `<aesir-menubar label="Application menu" menus='[{"label":"File","value":"file","items":[{"label":"New file","value":"new"}]}]'></aesir-menubar>`,
    open: () => page.getByRole('menuitem', { name: 'File' }).click(),
    use: (host) => expectEvent(host, 'select', () => page.getByRole('menuitem', { name: 'New file' }).click())
  },
  {
    tag: 'aesir-tag-input',
    markup: `<aesir-tag-input label="Topics" options='[{"label":"Accessibility","value":"accessibility"},{"label":"Frontend","value":"frontend"}]'></aesir-tag-input>`,
    open: () => page.getByRole('combobox', { name: 'Topics' }).click(),
    use: async (host) => {
      await page.getByRole('option', { name: 'Frontend' }).click();
      expect(host.value).toEqual(['frontend']);
    }
  },
  {
    tag: 'aesir-dialog',
    modal: true,
    screen: true,
    markup: `<aesir-dialog title="Settings"><button type="button">Dialog action</button></aesir-dialog>`,
    open: (host) => (host.open = true),
    use: () => expectClick(page.getByRole('button', { name: 'Dialog action' }))
  },
  {
    tag: 'aesir-drawer',
    modal: true,
    screen: true,
    markup: `<aesir-drawer label="Navigation"><button type="button">Drawer action</button></aesir-drawer>`,
    open: (host) => (host.open = true),
    use: () => expectClick(page.getByRole('button', { name: 'Drawer action' }))
  },
  {
    tag: 'aesir-command-menu',
    modal: true,
    screen: true,
    markup: `<aesir-command-menu groups='[{"label":"Actions","items":[{"id":"deploy","label":"Deploy"}]}]'></aesir-command-menu>`,
    open: (host) => (host.open = true),
    use: (host) => expectEvent(host, 'select', () => page.getByText('Deploy', { exact: true }).click())
  }
];

export const overlayTags = [...new Set([...overlays.map((overlay) => overlay.tag), 'aesir-button', 'aesir-sidebar'])];

const scene = (trigger, edge = 'start') => `
  <div id="trap" style="position: relative; z-index: 1; display: flex; align-items: flex-start; justify-content: ${edge}; height: 96px; overflow: hidden; contain: paint; transform: translateZ(0)">${trigger}</div>
  <div style="position: relative; z-index: 50; display: flex; flex-wrap: wrap; gap: 4px">
    ${'<aesir-button>Neighbor</aesir-button>'.repeat(24)}
  </div>
  <button type="button" id="page-button">Page button</button>
`;

async function expectEvent(host, type, action) {
  let events = 0;
  const count = () => events++;
  host.addEventListener(type, count);
  await action();
  host.removeEventListener(type, count);
  expect(events).toBe(1);
}

async function expectClick(locator) {
  let clicks = 0;
  locator.element().addEventListener('click', () => clicks++, { once: true });
  await locator.click();
  expect(clicks).toBe(1);
}

/** Open top-layer nodes of a host, menu backdrops excluded. */
const openLayers = (host) => [...host.shadowRoot.querySelectorAll(':popover-open')].filter((node) => !node.hasAttribute('data-aesir-menu-backdrop'));

const composedContains = (outer, node) => {
  for (; node; node = node.assignedSlot ?? node.parentNode ?? node.host) if (node === outer) return true;
  return false;
};

/** The innermost element painted at a point, through shadow roots. */
function deepElementFromPoint(x, y) {
  let hit = document.elementFromPoint(x, y);
  for (let inner; hit?.shadowRoot && (inner = hit.shadowRoot.elementFromPoint(x, y)) && inner !== hit; ) hit = inner;
  return hit;
}

/** Points across the element that something else paints over. */
function coveredPoints(element) {
  const rect = element.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) return ['empty'];
  const covered = [];
  for (const fx of [0.1, 0.5, 0.9])
    for (const fy of [0.1, 0.5, 0.9]) {
      const [x, y] = [rect.left + rect.width * fx, rect.top + rect.height * fy];
      const hit = deepElementFromPoint(x, y);
      if (!composedContains(element, hit)) covered.push(`${Math.round(x)},${Math.round(y)} → ${hit?.id || hit?.localName}`);
    }
  return covered;
}

const gap = (a, b) => Math.max(0, a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);

function addCover() {
  const cover = document.createElement('div');
  cover.id = 'cover';
  cover.style.cssText = 'position: fixed; inset: 0; z-index: 2147483647; background: rgb(255 0 0 / 4%)';
  document.body.append(cover);
  return cover;
}

async function expectPageRestored() {
  await expect
    .poll(() => [...document.querySelectorAll('*')].filter((element) => element.shadowRoot && openLayers(element).length && element.localName !== 'aesir-toaster').map((element) => element.localName))
    .toEqual([]);
  expect(document.documentElement.style.overflow).toBe('');
  await expectClick(page.getByRole('button', { name: 'Page button' }));
}

/** Everything wrong with how an open overlay is painted; polled until its motion and positioning settle. */
function layerProblems(host, overlay) {
  const [layer] = openLayers(host);
  if (!layer) return ['not in the top layer'];
  const panel = overlay.screen ? layer.querySelector('[role="dialog"]') : layer;
  // Tooltips ignore the pointer; let hit-testing see them to check what is painted on top.
  if (overlay.tag === 'aesir-tooltip') layer.style.pointerEvents = 'auto';
  const problems = coveredPoints(panel);
  const style = getComputedStyle(layer);
  const rect = layer.getBoundingClientRect();
  if (style.marginTop !== '0px' || style.marginLeft !== '0px') problems.push(`margin ${style.margin}`);
  if (parseFloat(style.borderTopWidth) > 1) problems.push(`border ${style.borderTopWidth}`);
  if (overlay.screen && (rect.left || rect.top || rect.width !== innerWidth || rect.height !== innerHeight)) problems.push(`not full screen ${JSON.stringify(rect)}`);
  if (!overlay.screen && gap(rect, host.getBoundingClientRect()) > 16) problems.push(`away from its trigger ${JSON.stringify(rect)} ${JSON.stringify(host.getBoundingClientRect())}`);
  // A panel measured before it reached its place keeps a squeezed width and scrolls its content.
  if (!overlay.screen && rect.width < 150) problems.push(`squeezed to ${rect.width}px`);
  if (layer.scrollWidth > layer.clientWidth || layer.offsetWidth - layer.clientWidth > 2 * parseFloat(style.borderLeftWidth)) problems.push('scrollbar');
  // A modal overlay's backdrop takes the whole page, the cover included; a non-modal one leaves it alone.
  const corner = document.elementFromPoint(innerWidth - 2, innerHeight - 2);
  const expectedCorner = overlay.corner ?? (overlay.modal ? host : document.getElementById('cover'));
  if (corner !== expectedCorner) problems.push(`page corner hits ${corner?.id || corner?.localName}`);
  return problems;
}

const expectOnTop = (host, overlay) => expect.poll(() => layerProblems(host, overlay).join('; ')).toBe('');

export function overlayStackingSuite({ toasts = false } = {}) {
  afterEach(async () => {
    document.body.replaceChildren();
    await page.viewport(1280, 720);
  });

  describe('overlay stacking', () => {
    const cases = overlays.flatMap((overlay) => (overlay.screen ? ['start'] : ['start', 'end']).map((edge) => ({ ...overlay, edge, name: overlay.name ?? overlay.tag })));
    test.each(cases)('$name opened at the $edge edge paints above every page layer and stays usable', async (overlay) => {
      await mount(scene(overlay.markup, overlay.edge));
      const host = document.querySelector(overlay.tag);

      await overlay.open(host);
      const cover = addCover();
      await expectOnTop(host, overlay);
      if (overlay.use) await overlay.use(host);

      cover.remove();
      await userEvent.keyboard('{Escape}');
      await userEvent.unhover(document.body);
      await expectPageRestored();
    });

    test('closed overlay hosts never cover page layers', async () => {
      await mount(`${overlays.map((overlay) => overlay.markup).join('')}<div id="layer" style="position: fixed; inset: 0; z-index: 1"></div>`);

      for (const host of document.querySelectorAll(overlays.map((overlay) => overlay.tag).join(','))) {
        const rect = host.getBoundingClientRect();
        if (rect.width && rect.height) expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)?.id, host.localName).toBe('layer');
      }
    });

    test('mobile sidebar drawer paints above every page layer', async () => {
      await page.viewport(375, 812);
      await mount(scene(`<aesir-sidebar items='[{"label":"Home","value":"home"}]'></aesir-sidebar>`));
      const host = document.querySelector('aesir-sidebar');

      host.open = true;
      const cover = addCover();
      await expectOnTop(host, { tag: 'aesir-sidebar', modal: true, screen: true });
      cover.remove();
      await userEvent.keyboard('{Escape}');
      await expectPageRestored();
    });

    test('the most recently opened overlay is on top and Escape closes them in reverse order', async () => {
      await mount(
        scene(`
          <aesir-popover modal="false"><button type="button">Popover trigger</button><div slot="content">Popover content</div></aesir-popover>
          <aesir-dialog title="Settings">
            <aesir-tooltip content="An unclean pipeline has at least one test that fails and then passes in a later run." delay="0"><button type="button">Tooltip trigger</button></aesir-tooltip>
            <aesir-dropdown label="Actions" ${menuItems}><button type="button">Dropdown trigger</button></aesir-dropdown>
          </aesir-dialog>
          <aesir-toaster></aesir-toaster>
        `)
      );
      const [popover, dialog, tooltip, dropdown, toaster] = ['aesir-popover', 'aesir-dialog', 'aesir-tooltip', 'aesir-dropdown', 'aesir-toaster'].map((tag) => document.querySelector(tag));
      const popoverPanel = () => openLayers(popover)[0];

      await page.getByRole('button', { name: 'Popover trigger' }).click();
      await expect.poll(() => popoverPanel() && coveredPoints(popoverPanel())).toEqual([]);

      dialog.open = true;
      await expectOnTop(dialog, { tag: 'aesir-dialog', modal: true, screen: true });
      expect(coveredPoints(popoverPanel()).length).toBeGreaterThan(0);

      await page.getByRole('button', { name: 'Tooltip trigger' }).hover();
      await expectOnTop(tooltip, { tag: 'aesir-tooltip', corner: dialog });
      await userEvent.unhover(page.getByRole('button', { name: 'Tooltip trigger' }));

      await page.getByRole('button', { name: 'Dropdown trigger' }).click();
      await expectOnTop(dropdown, { tag: 'aesir-dropdown', modal: true });
      // The click on the dropdown trigger landed outside the non-modal popover.
      await expect.poll(popoverPanel).toBeUndefined();

      if (toasts) {
        globalThis.Aesir.toast('Saved', undefined, { duration: 0 });
        await expect.poll(() => toaster.shadowRoot.querySelector('.aesir-toast') && coveredPoints(toaster.shadowRoot.querySelector('.aesir-toast'))).toEqual([]);
        globalThis.Aesir.toast.dismiss?.();
      }

      await userEvent.keyboard('{Escape}');
      await expect.poll(() => openLayers(dropdown).length).toBe(0);
      expect(dialog.open).toBe(true);
      expect(coveredPoints(dialog.shadowRoot.querySelector('[role="dialog"]'))).toEqual([]);

      await userEvent.keyboard('{Escape}');
      await expect.poll(() => dialog.open).toBe(false);
      await expectPageRestored();
    });

    test('a dropdown opened inside a drawer paints above it and closes on its own', async () => {
      await mount(scene(`<aesir-drawer label="Navigation"><aesir-dropdown label="Actions" ${menuItems}><button type="button">Dropdown trigger</button></aesir-dropdown></aesir-drawer>`));
      const [drawer, dropdown] = ['aesir-drawer', 'aesir-dropdown'].map((tag) => document.querySelector(tag));

      drawer.open = true;
      await expectOnTop(drawer, { tag: 'aesir-drawer', modal: true, screen: true });
      await page.getByRole('button', { name: 'Dropdown trigger' }).click();
      await expectOnTop(dropdown, { tag: 'aesir-dropdown', modal: true });

      await userEvent.keyboard('{Escape}');
      await expect.poll(() => openLayers(dropdown).length).toBe(0);
      expect(drawer.open).toBe(true);
      await userEvent.keyboard('{Escape}');
      await expectPageRestored();
    });

    test('an overlay whose host moves in the page while open stays on top and usable', async () => {
      const overlay = overlays.find((entry) => entry.tag === 'aesir-dropdown' && entry.modal);
      await mount(`${scene(overlay.markup)}<div id="target"></div>`);
      const host = document.querySelector(overlay.tag);

      await overlay.open(host);
      await expectOnTop(host, overlay);
      document.getElementById('target').append(host);
      const cover = addCover();
      await expectOnTop(host, overlay);
      await overlay.use(host);

      cover.remove();
      await expectPageRestored();
    });
  });
}
