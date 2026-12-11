import '../../dist/aesir-html.min.js';
import { page } from 'vitest/browser';
import { afterEach, expect, test } from 'vitest';
import { mount } from './test-utils.js';
import { applyTheme } from './setup.js';

afterEach(() => document.body.replaceChildren());

test('applies toaster and per-toast color options from HTML', async () => {
  applyTheme('light');
  await mount('<aesir-toaster colored-states></aesir-toaster>');
  const host = document.querySelector('aesir-toaster');
  const reference = document.createElement('div');
  host.after(reference);

  const id = globalThis.Aesir.toast.info('Status update', undefined, { duration: 0 });
  const card = () => host.shadowRoot.querySelector(`[data-toast-id="${id}"]`);
  const background = () => card() && getComputedStyle(card()).backgroundColor;

  try {
    reference.style.backgroundColor = 'var(--ds-surface-blue)';
    await expect.poll(background).toBe(getComputedStyle(reference).backgroundColor);

    globalThis.Aesir.toast.update(id, { color: 'teal' });
    reference.style.backgroundColor = 'var(--ds-surface-teal)';
    await expect.poll(background).toBe(getComputedStyle(reference).backgroundColor);

    host.style.setProperty('--aesir-toast-surface', 'var(--ds-surface-purple)');
    reference.style.backgroundColor = 'var(--ds-surface-purple)';
    await expect.poll(background).toBe(getComputedStyle(reference).backgroundColor);
  } finally {
    globalThis.Aesir.toast.dismiss(id);
  }
});

test('offers bulk dismissal when ten notifications are open', async () => {
  await mount('<aesir-toaster></aesir-toaster>');
  const host = document.querySelector('aesir-toaster');
  const { toast } = globalThis.Aesir;
  const dismissAll = page.getByRole('button', { name: 'Dismiss all' });
  const cards = () => [...host.shadowRoot.querySelectorAll('[data-toast-id]')];

  try {
    for (let index = 1; index <= 9; index++) toast.info(`Notification ${index}`, undefined, { duration: 0 });
    await expect.poll(() => cards().length).toBe(9);
    await expect.element(dismissAll).not.toBeInTheDocument();

    host.setAttribute('dismiss-all-threshold', '3');
    await expect.element(dismissAll).toBeVisible();
    await expect.element(page.getByText('9 notifications')).toBeVisible();

    host.setAttribute('dismiss-all-threshold', '0');
    await expect.element(dismissAll).not.toBeInTheDocument();

    toast.loading('Working');
    await expect.poll(() => cards().length).toBe(10);
    await expect.element(dismissAll).not.toBeInTheDocument();
    host.removeAttribute('dismiss-all-threshold');
    await expect.element(dismissAll).toBeVisible();
    await expect.element(page.getByText('10 notifications')).toBeVisible();

    const [front, back] = cards();
    await expect.poll(() => back.offsetHeight).toBe(front.offsetHeight);
    await expect.poll(() => Math.round(front.getBoundingClientRect().top - back.getBoundingClientRect().top)).toBe(8);

    await dismissAll.hover();
    await expect.poll(() => back.offsetHeight).toBeLessThan(front.offsetHeight);
    await expect.poll(() => Math.round(front.getBoundingClientRect().top - back.getBoundingClientRect().bottom)).toBe(8);

    await dismissAll.click();
    await expect.poll(() => cards().length).toBe(0);
    await expect.element(dismissAll).not.toBeInTheDocument();
  } finally {
    toast.dismiss();
  }
});
