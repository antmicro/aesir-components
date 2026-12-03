import '../../dist/components/aesir-chart.min.js';
import { afterEach, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => document.body.replaceChildren());

test('a modular rolling chart retains time labels as they move in a narrow plot', async () => {
  const start = 1_767_268_800_000;
  const minute = 60_000;
  const data = Array.from({ length: 13 }, (_, index) => ({ timestamp: start + index * minute, value: 25 + index }));
  const time = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  await mount('<aesir-chart label="CPU" style="width: 300px" animate-window y-min="0" y-max="100"></aesir-chart>');
  const chart = document.querySelector('aesir-chart');
  Object.assign(chart, { data: data.slice(0, -1), from: start, to: start + 11 * minute });

  const tick = (index) => [...chart.shadowRoot.querySelectorAll('.lc-axis.placement-bottom text')].find((label) => label.textContent.trim() === time.format(data[index].timestamp));
  await expect.poll(() => tick(10)).toBeTruthy();
  const previous = tick(10);
  const oldX = Number(previous.getAttribute('x'));

  Object.assign(chart, { data, from: start + minute, to: data[12].timestamp });
  await expect.poll(() => Number(previous.getAttribute('x'))).toBeLessThan(oldX - 10);
  expect(tick(10)).toBe(previous);
  expect(tick(12)).toBeTruthy();
});

test('a modular chart shows loading and error states from attributes', async () => {
  await mount('<aesir-chart label="CPU" loading></aesir-chart>');
  const chart = document.querySelector('aesir-chart');
  const state = () => chart.shadowRoot.querySelector('[role="img"]');

  await expect.poll(() => state()?.getAttribute('aria-label')).toBe('CPU. Loading.');
  const skeleton = state().querySelector('.aesir-skeleton');
  expect(skeleton.getBoundingClientRect().height).toBeGreaterThan(50);
  expect(getComputedStyle(skeleton).backgroundImage).not.toBe('none');

  chart.removeAttribute('loading');
  chart.setAttribute('error', 'Could not load metrics.');
  await expect.poll(() => state()?.getAttribute('aria-label')).toBe('CPU. Could not load metrics.');
  expect(state().textContent).toBe('Could not load metrics.');
});
