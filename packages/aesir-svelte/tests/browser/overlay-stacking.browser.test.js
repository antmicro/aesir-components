import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, test } from 'vitest';
import OverlayStackingFixture from '../fixtures/overlay-stacking-fixture.svelte';

const paintedOnTop = (element) => {
  // Tooltips ignore the pointer; let hit-testing see them to check what is painted on top.
  element.style.pointerEvents = 'auto';
  const rect = element.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  return element === hit || element.contains(hit);
};

const openers = {
  dropdown: async () => {
    await page.getByRole('button', { name: 'Actions' }).click();
    return page.getByRole('menuitem', { name: 'Edit' });
  },
  select: async () => {
    await page.getByRole('combobox', { name: 'Letter' }).click();
    return page.getByRole('option', { name: 'Alpha' });
  },
  popover: async () => {
    await page.getByRole('button', { name: 'Details' }).click();
    return page.getByText('Popover body');
  },
  'hover-card': async () => {
    await page.getByRole('button', { name: 'Preview' }).hover();
    return page.getByText('Preview details');
  },
  tooltip: async () => {
    // Start the pointer away from the trigger so the hover always enters it.
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    await page.getByRole('button', { name: 'Help' }).hover();
    return page.getByRole('tooltip');
  },
  autocomplete: async () => {
    await page.getByRole('combobox', { name: 'City' }).click();
    return page.getByRole('option', { name: 'Alpha' });
  },
  'tag-input': async () => {
    const input = page.getByRole('combobox', { name: 'Topics' });
    await input.click();
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    return page.getByRole('option', { name: 'Alpha' });
  },
  'date-picker': async () => {
    await page.getByRole('button', { name: 'Send date' }).click();
    return page.getByRole('dialog', { name: 'Choose date' });
  },
  'date-range-picker': async () => {
    await page.getByRole('button', { name: 'Start date' }).click();
    return page.getByRole('dialog', { name: 'Choose date' });
  },
  menubar: async () => {
    await page.getByRole('menuitem', { name: 'File' }).click();
    return page.getByRole('menuitem', { name: 'New file' });
  },
  'context-menu': async () => {
    await page.getByRole('button', { name: 'Surface' }).click({ button: 'right' });
    return page.getByRole('menuitem', { name: 'Copy' });
  }
};

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

const settled = async () => {
  let previous = '';
  await expect
    .poll(async () => {
      await frame();
      const rect = document.querySelector('[role="dialog"], [role="alertdialog"]')?.getBoundingClientRect();
      const current = rect ? [rect.x, rect.y, rect.width, rect.height].join() : '';
      const still = current !== '' && current === previous;
      previous = current;
      return still;
    })
    .toBe(true);
};

describe('floating overlays paint above the layer they open from', () => {
  for (const container of ['page', 'dialog', 'drawer', 'drawer-right', 'alert-dialog', 'popover']) {
    for (const [child, open] of Object.entries(openers)) {
      if (container === 'popover' && ['popover', 'hover-card'].includes(child)) continue;
      test(`${child} in ${container}`, async () => {
        await render(OverlayStackingFixture, { container, child });
        if (container !== 'page') await settled();
        const target = await open();
        await expect.element(target).toBeVisible();
        await expect.poll(() => paintedOnTop(target.element())).toBe(true);
      });
    }
  }
});
