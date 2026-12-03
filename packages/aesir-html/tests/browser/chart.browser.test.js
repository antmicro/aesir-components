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

test('a modular chart draws annotations from a JSON attribute inside the plot', async () => {
  const hour = 3_600_000;
  const start = 1_767_254_400_000;
  const data = JSON.stringify(Array.from({ length: 5 }, (_, index) => ({ timestamp: start + index * hour, value: 20 + index * 10 })));
  const annotations = JSON.stringify([{ y: 50, label: 'Limit' }, { x: [start + hour, start + 2 * hour], label: 'Maintenance' }, { x: start + 3 * hour }, { y: 500, label: 'Out of view' }]);

  await mount(`<aesir-chart label="CPU" style="width: 400px" y-min="0" y-max="100" data='${data}' annotations='${annotations}'></aesir-chart>`);
  const chart = document.querySelector('aesir-chart');
  const root = chart.shadowRoot;
  await expect.poll(() => root.querySelectorAll('line.annotation').length).toBe(2);

  const plot = root.querySelector('.lc-chart-clip, svg').getBoundingClientRect();
  const [limit, deploy] = root.querySelectorAll('line.annotation');
  expect(Number(limit.getAttribute('y1'))).toBe(Number(limit.getAttribute('y2')));
  expect(Number(deploy.getAttribute('x1'))).toBe(Number(deploy.getAttribute('x2')));
  for (const line of [limit, deploy]) {
    const box = line.getBoundingClientRect();
    expect(box.top).toBeGreaterThanOrEqual(plot.top);
    expect(box.bottom).toBeLessThanOrEqual(plot.bottom);
  }

  const band = root.querySelector('rect.annotation');
  expect(Number(band.getAttribute('width'))).toBeGreaterThan(0);
  expect([...root.querySelectorAll('text.annotation')].map((label) => label.textContent)).toEqual(['Limit', 'Maintenance']);
  expect(root.querySelector('[role="img"]').getAttribute('aria-label')).toContain('Marked: Limit, Maintenance, Out of view.');
});

test('a horizontal bar chart draws value annotations as vertical lines', async () => {
  await mount(
    `<aesir-chart type="bar" orientation="horizontal" label="Visitors" style="width: 400px" data='[{"label":"A","value":10},{"label":"B","value":30}]' annotations='[{"y":20},{"x":"B"}]'></aesir-chart>`
  );
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('line.annotation').length).toBe(2);

  const [target, category] = root.querySelectorAll('line.annotation');
  expect(target.getAttribute('x1')).toBe(target.getAttribute('x2'));
  expect(category.getAttribute('y1')).toBe(category.getAttribute('y2'));
});
