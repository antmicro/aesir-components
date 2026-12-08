import '../../dist/aesir-html.min.js';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => {
  document.body.replaceChildren();
});

const openLayers = (host) => [...host.shadowRoot.querySelectorAll(':popover-open')].filter((node) => !node.hasAttribute('data-aesir-menu-backdrop'));
const cities = `options='[{"label":"Warsaw","value":"warsaw"},{"label":"Prague","value":"prague"}]'`;

describe('nested floating panels', () => {
  test.each(['false', 'true'])('a list opened inside a popover (modal=%s) keeps it open, and one outside click closes both', async (modal) => {
    await mount(`
      <aesir-popover modal="${modal}"><button type="button">Filters</button><div slot="content"><aesir-autocomplete-box label="City" ${cities}></aesir-autocomplete-box></div></aesir-popover>
      <button type="button" id="outside" style="margin-top: 400px">Outside</button>
    `);
    const [popover, box] = [document.querySelector('aesir-popover'), document.querySelector('aesir-autocomplete-box')];
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect.poll(() => openLayers(popover).length).toBe(1);
    await page.getByRole('combobox', { name: 'City' }).click();
    await expect.poll(() => openLayers(box).length).toBe(1);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect({ popover: popover.open, panel: openLayers(popover).length }).toEqual({ popover: true, panel: 1 });

    await userEvent.click(document.getElementById('outside'), { force: true });
    await expect.poll(() => openLayers(popover).length + openLayers(box).length).toBe(0);
    const state = document[Symbol.for('aesir.overlay-state.v1')];
    expect({ exclusive: state.exclusive.size, layers: state.registry?.layers.length ?? 0 }).toEqual({ exclusive: 0, layers: 0 });
  });
});
