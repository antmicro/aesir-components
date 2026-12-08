import '../../dist/components/aesir-chart.min.js';
import { page } from 'vitest/browser';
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

test('a null measurement splits a line while zero remains a plotted value', async () => {
  const start = 1_767_268_800_000;
  const data = [1, 0, null, 2, 3].map((value, index) => ({ timestamp: start + index * 60_000, value }));
  await mount(`<aesir-chart label="CPU" style="width: 400px" data='${JSON.stringify(data)}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => [...root.querySelectorAll('path[d]')].some((path) => /^M[^M]*L[^M]*M[^M]*L[^M]*$/.test(path.getAttribute('d')))).toBe(true);
});

test('a modular line chart shows loading, error, and empty states', async () => {
  await mount('<aesir-chart label="CPU" loading></aesir-chart>');
  const chart = document.querySelector('aesir-chart');
  const state = () => chart.shadowRoot.querySelector('[role="img"]');

  await expect.poll(() => state()?.getAttribute('aria-label')).toBe('CPU. Loading.');
  expect(state().getAttribute('aria-busy')).toBe('true');
  const trace = state().querySelector('.placeholder-trace');
  expect(trace.getBoundingClientRect().height).toBeGreaterThan(50);
  expect(trace.querySelector('.placeholder-sweep')).toBeTruthy();

  chart.removeAttribute('loading');
  chart.setAttribute('error', 'Could not load metrics.');
  await expect.poll(() => state()?.getAttribute('aria-label')).toBe('CPU. Could not load metrics.');
  expect(state().querySelector('.plot-message').textContent).toBe('Could not load metrics.');
  expect(state().querySelector('svg[aria-hidden="true"]')).toBeTruthy();
  expect(state().querySelector('.placeholder-sweep')).toBeNull();

  chart.removeAttribute('error');
  await expect.poll(() => state()?.getAttribute('aria-label')).toBe('CPU. No data.');
  expect(state().querySelector('.plot-message').textContent).toBe('No data');
  expect(state().querySelector('svg[aria-hidden="true"]')).toBeTruthy();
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

test('a chart leaves out annotation labels that would overlap an earlier one', async () => {
  const data = JSON.stringify(Array.from({ length: 11 }, (_, index) => ({ x: index * 10, y: 50 })));
  const annotations = JSON.stringify([
    { x: 20, label: 'Reboot' },
    { x: [22, 40], label: 'Off' },
    { x: 80, label: 'Deploy' }
  ]);

  await mount(`<aesir-chart type="scatter" label="Load" style="width: 300px" data='${data}' annotations='${annotations}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('line.annotation').length).toBe(2);

  expect([...root.querySelectorAll('text.annotation')].map((label) => label.textContent)).toEqual(['Reboot', 'Deploy']);
  expect(root.querySelector('[role="img"]').getAttribute('aria-label')).toContain('Marked: Reboot, Off, Deploy.');
});

test('a single-series chart colors its line by value with value-colors', async () => {
  const start = 1_767_254_400_000;
  const data = JSON.stringify([20, 60, 95, 40].map((value, index) => ({ timestamp: start + index * 3_600_000, value })));
  const stops = JSON.stringify([
    { value: 75, color: 'red' },
    { value: 50, color: 'yellow' },
    { value: 'high', color: 'blue' }
  ]);

  await mount(`<aesir-chart type="area" label="CPU" style="width: 400px" y-min="0" y-max="100" data='${data}' value-colors='${stops}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelector('linearGradient[id$="-value"]')).toBeTruthy();

  const gradient = root.querySelector('linearGradient[id$="-value"]');
  expect([...gradient.querySelectorAll('stop')].map((stop) => [stop.getAttribute('offset'), stop.style.stopColor])).toEqual([
    ['0.5', 'yellow'],
    ['0.75', 'red']
  ]);
  const paint = `url(#${gradient.id})`;
  expect([...root.querySelectorAll('path')].some((path) => path.getAttribute('stroke') === paint)).toBe(true);

  const fill = root.querySelector('linearGradient[id$="-value-fill"]');
  const opacities = [...fill.querySelectorAll('stop')].map((stop) => Number(stop.style.stopOpacity));
  expect(opacities[0]).toBe(0);
  expect(opacities.at(-1)).toBe(0.3);
  expect([...root.querySelectorAll('path')].some((path) => path.getAttribute('fill') === `url(#${fill.id})`)).toBe(true);
});

test('value-colors leaves charts with several series in their series colors', async () => {
  await mount(
    `<aesir-chart label="Traffic" style="width: 400px" data='[{"timestamp":1767254400000,"a":1,"b":2},{"timestamp":1767258000000,"a":3,"b":1}]' series='[{"key":"a","label":"A"},{"key":"b","label":"B"}]' value-colors='[{"value":2,"color":"red"}]'></aesir-chart>`
  );
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('.legend li').length).toBe(2);
  expect(root.querySelector('linearGradient[id$="-value"]')).toBeNull();
});

for (const [name, type, attributes] of [
  ['line', 'line', ''],
  ['step line', 'line', 'curve="step"'],
  ['line with dots', 'line', 'dots'],
  ['area', 'area', '']
]) {
  test(`a category ${name} chart shows the point nearest the pointer in its tooltip`, async () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = JSON.stringify(months.map((month, index) => ({ month, visitors: 100 + index * 20 })));
    const series = JSON.stringify([{ key: 'visitors', label: 'Visitors' }]);
    await mount(`<aesir-chart type="${type}" ${attributes} label="Visitors" x="month" style="width: 600px" data='${data}' series='${series}'></aesir-chart>`);
    const root = document.querySelector('aesir-chart').shadowRoot;

    const tick = (label) => [...root.querySelectorAll('text.lc-axis-tick-label')].find((text) => text.textContent.trim() === label);
    await expect.poll(() => tick('Jun')).toBeTruthy();
    const center = (label) => {
      const rect = tick(label).getBoundingClientRect();
      return rect.left + rect.width / 2;
    };
    const step = center('Mar') - center('Feb');
    const layer = root.querySelector('.lc-tooltip-context');
    const plot = layer.getBoundingClientRect();
    const tooltip = () => root.querySelector('.lc-tooltip-content')?.textContent ?? '';

    // Either side of a point, up to halfway to its neighbour, shows that point.
    for (const [x, expected] of [
      [center('Feb') - step * 0.3, 'Feb'],
      [center('Feb') + step * 0.05, 'Feb'],
      [center('Feb') + step * 0.3, 'Feb'],
      [center('Mar') - step * 0.3, 'Mar']
    ]) {
      await page.elementLocator(layer).hover({ position: { x: x - plot.left, y: plot.height / 2 } });
      await expect.poll(tooltip).toContain(expected);
    }
  });
}

test('tooltip-label replaces the x value in the tooltip heading', async () => {
  const data = JSON.stringify([
    { label: 'Jan', value: 3, note: 'Pipeline #101' },
    { label: 'Feb', value: 5, note: 'Pipeline #102' }
  ]);
  await mount(`<aesir-chart type="bar" label="Flips" tooltip-label="note" style="width: 400px" data='${data}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  const tick = () => [...root.querySelectorAll('text.lc-axis-tick-label')].find((text) => text.textContent.trim() === 'Feb');
  await expect.poll(tick).toBeTruthy();
  const layer = root.querySelector('.lc-tooltip-context');
  const plot = layer.getBoundingClientRect();
  const label = tick().getBoundingClientRect();

  await page.elementLocator(layer).hover({ position: { x: label.left + label.width / 2 - plot.left, y: plot.height / 2 } });
  await expect.poll(() => root.querySelector('.lc-tooltip-content')?.textContent ?? '').toContain('Pipeline #102');
});

test('a bar sparkline draws stacked bars and a hatched band without axes, grid or legend', async () => {
  const data = JSON.stringify([
    { label: '#1', a: 2, b: 1 },
    { label: '#2', a: 1, b: 0 },
    { label: '#3', a: 3, b: 2 }
  ]);
  const series = JSON.stringify([
    { key: 'a', label: 'Flips' },
    { key: 'b', label: 'Tolerated' }
  ]);
  await mount(
    `<aesir-chart type="sparkline" bars series-layout="stack" label="Flips" style="width: 300px" data='${data}' series='${series}' annotations='[{"x":["#2","#3"],"pattern":"hatch"}]'></aesir-chart>`
  );
  const root = document.querySelector('aesir-chart').shadowRoot;

  await expect.poll(() => root.querySelectorAll('path[fill]').length).toBe(2);
  expect(root.querySelector('rect.annotation').getAttribute('fill')).toMatch(/^url\(#.*-hatch-0\)$/);
  expect(root.querySelector('.lc-axis, .lc-grid, .legend')).toBeNull();
});

test('a secondary series is drawn as a line on a right axis over the bars', async () => {
  const data = JSON.stringify([
    { label: 'W1', runs: 30, rate: 100 },
    { label: 'W2', runs: 20, rate: 50 }
  ]);
  const series = JSON.stringify([
    { key: 'runs', label: 'Runs' },
    { key: 'rate', label: 'Rate', axis: 'secondary', color: 'red' }
  ]);
  await mount(`<aesir-chart type="bar" label="Runs" style="width: 400px" data='${data}' series='${series}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;

  await expect.poll(() => root.querySelectorAll('.lc-bar').length).toBe(2);
  expect(root.querySelector('path.secondary').getAttribute('stroke')).toBe('red');
  expect(root.querySelector('.lc-axis.placement-right')).toBeTruthy();
});

test('a stacked bar sparkline draws negative values below the zero line', async () => {
  const data = JSON.stringify([
    { label: '#1', a: 2, b: -1 },
    { label: '#2', a: 1, b: -2 }
  ]);
  await mount(`<aesir-chart type="sparkline" bars series-layout="stack" label="Net" style="width: 300px" data='${data}' series='${twoSeries}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('path[fill]').length).toBe(2);

  const [gain, loss] = [...root.querySelectorAll('path[fill]')].map((path) => path.getBBox());
  expect(loss.y).toBeGreaterThanOrEqual(gain.y + gain.height - 0.5);
});

test('a flow chart dispatches select with the history of a clicked entity', async () => {
  const data = JSON.stringify([
    { label: 'W1', series: 'open', id: 1 },
    { label: 'W1', series: 'open', id: 2 },
    { label: 'W2', series: 'done', id: 1 },
    { label: 'W2', series: 'open', id: 2 }
  ]);
  const series = JSON.stringify([
    { key: 'open', label: 'Open' },
    { key: 'done', label: 'Done', below: true }
  ]);
  await mount(`<aesir-chart type="flow" label="Tickets" style="width: 400px" data='${data}' series='${series}'></aesir-chart>`);
  const chart = document.querySelector('aesir-chart');
  const root = chart.shadowRoot;
  await expect.poll(() => root.querySelectorAll('.flow-node').length).toBe(3);
  expect(root.querySelectorAll('.flow-thread')).toHaveLength(1);

  const selected = new Promise((resolve) => chart.addEventListener('select', (event) => resolve(event.detail)));
  const done = [...root.querySelectorAll('.flow-node')].at(-1).getBoundingClientRect();
  root.querySelector('.flow-hit').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: done.x + done.width / 2, clientY: done.y + done.height / 2 }));
  const detail = await selected;
  expect(detail).toMatchObject({ x: 'W2', series: 'done' });
  expect(detail.samples).toHaveLength(2);
  expect(root.querySelector('.flow-card').textContent).toContain('W2: Done');
});

const tickets = [
  { label: 'W1', series: 'open', id: 1, name: 'First' },
  { label: 'W1', series: 'open', id: 2, name: 'Second' },
  { label: 'W2', series: 'done', id: 1, name: 'First' },
  { label: 'W2', series: 'open', id: 2, name: 'Second' }
];
const ticketSeries = JSON.stringify([
  { key: 'open', label: 'Open' },
  { key: 'done', label: 'Done', below: true }
]);

test('a flow chart stacks below categories under the baseline', async () => {
  await mount(`<aesir-chart type="flow" label="Tickets" style="width: 400px" data='${JSON.stringify(tickets)}' series='${ticketSeries}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('.flow-node').length).toBe(3);

  const baseline = Number(root.querySelector('.flow-baseline').getAttribute('y1'));
  const below = [...root.querySelectorAll('.flow-node')].filter((node) => node.y.baseVal.value > baseline);
  expect(below.map((node) => node.getAttribute('fill'))).toEqual([root.querySelectorAll('.flow-node')[2].getAttribute('fill')]);
});

test('a flow chart pins entities from the keyboard and reports the pin as selected', async () => {
  await mount(`<aesir-chart type="flow" label="Tickets" tooltip-label="name" style="width: 400px" data='${JSON.stringify(tickets)}' series='${ticketSeries}'></aesir-chart>`);
  const chart = document.querySelector('aesir-chart');
  const root = chart.shadowRoot;
  await expect.poll(() => root.querySelectorAll('.flow-node').length).toBe(3);
  const changes = [];
  chart.addEventListener('change', (event) => changes.push(event.detail.selected));
  const hit = root.querySelector('.flow-hit');
  const press = (key) => hit.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  hit.focus();
  press('ArrowDown');
  press('ArrowRight');
  await expect.poll(() => root.querySelector('[aria-live]').textContent.trim()).toBe('Second, Open, W2');
  press('Enter');
  await expect.poll(() => root.querySelector('.flow-card')?.textContent).toContain('Second');
  press('Escape');
  await expect.poll(() => root.querySelector('.flow-card')).toBeNull();
  expect(changes).toEqual([2, undefined]);
});

test('a flow chart keeps a selected entity pinned when the data is reordered', async () => {
  await mount(`<aesir-chart type="flow" label="Tickets" tooltip-label="name" selected="1" style="width: 400px" series='${ticketSeries}'></aesir-chart>`);
  const chart = document.querySelector('aesir-chart');
  chart.data = tickets;
  await expect.poll(() => chart.shadowRoot.querySelector('.flow-card strong')?.textContent).toBe('First');

  chart.data = [...tickets].reverse();
  await expect.poll(() => chart.shadowRoot.querySelector('.flow-card strong')?.textContent).toBe('First');
});

test('a flow tooltip near the viewport edge stays on screen and wraps a long name', async () => {
  const name = 'sysbus-tag.OneShot Overriding Tag Should Override Read Exactly Once '.repeat(3).trim();
  const data = JSON.stringify(tickets.map((ticket) => (ticket.id === 1 ? { ...ticket, name } : ticket)));
  await mount(`<aesir-chart type="flow" label="Tickets" tooltip-label="name" style="position: fixed; left: 0; width: 240px" data='${data}' series='${ticketSeries}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('.flow-node').length).toBe(3);

  const done = [...root.querySelectorAll('.flow-node')].at(-1).getBoundingClientRect();
  root.querySelector('.flow-hit').dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: done.x + done.width / 2, clientY: done.y + done.height / 2 }));
  await expect.poll(() => root.querySelector('.flow-tooltip')?.matches(':popover-open')).toBe(true);
  const tooltip = root.querySelector('.flow-tooltip');
  await expect.poll(() => tooltip.getAttribute('style')).toContain('left');

  const bubble = tooltip.querySelector('.metric-tooltip');
  const rect = bubble.getBoundingClientRect();
  expect(rect.left).toBeGreaterThanOrEqual(0);
  expect(rect.right).toBeLessThanOrEqual(innerWidth);
  expect(bubble.scrollWidth).toBeLessThanOrEqual(bubble.clientWidth);
  const range = document.createRange();
  range.selectNodeContents(bubble.querySelector('.axis-label'));
  expect(range.getClientRects().length).toBeGreaterThan(1);
});

test('clicking a flow chart draws no focus ring around the plot', async () => {
  await mount(`<aesir-chart type="flow" label="Tickets" style="width: 400px" data='${JSON.stringify(tickets)}' series='${ticketSeries}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => root.querySelectorAll('.flow-node').length).toBe(3);
  const hit = root.querySelector('.flow-hit');
  const node = root.querySelector('.flow-node').getBoundingClientRect();
  const area = hit.getBoundingClientRect();

  await page.elementLocator(hit).click({ position: { x: node.x - area.x + node.width / 2, y: node.y - area.y + node.height / 2 } });
  expect(hit.matches(':focus')).toBe(true);
  expect(getComputedStyle(hit).outlineStyle).toBe('none');
});

test('time-zone shows axis and tooltip times in that zone', async () => {
  // 12:00 UTC is 21:00 in Tokyo, which has no daylight saving time
  const start = Date.UTC(2026, 0, 1, 12, 0);
  const data = JSON.stringify(Array.from({ length: 6 }, (_, index) => ({ timestamp: start + index * 60_000, value: 20 + index })));
  await mount(`<aesir-chart label="CPU" time-zone="Asia/Tokyo" style="width: 400px" data='${data}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  const ticks = () => [...root.querySelectorAll('.lc-axis.placement-bottom text')].map((text) => text.textContent.trim());
  await expect.poll(ticks).toContain('21:00');
  expect(ticks()).not.toContain('12:00');

  const layer = root.querySelector('.lc-tooltip-context');
  const plot = layer.getBoundingClientRect();
  await page.elementLocator(layer).hover({ position: { x: plot.width / 2, y: plot.height / 2 } });
  await expect.poll(() => root.querySelector('.lc-tooltip-content time')?.textContent ?? '').toMatch(/^Thu, 1 Jan 2026, 21:0\d GMT\+9$/);
});

test('an unknown time-zone falls back to the browser zone', async () => {
  const start = Date.UTC(2026, 0, 1, 12, 0);
  const data = JSON.stringify(Array.from({ length: 6 }, (_, index) => ({ timestamp: start + index * 60_000, value: 20 + index })));
  const local = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(start);
  await mount(`<aesir-chart label="CPU" time-zone="Not/AZone" style="width: 400px" data='${data}'></aesir-chart>`);
  const root = document.querySelector('aesir-chart').shadowRoot;
  await expect.poll(() => [...root.querySelectorAll('.lc-axis.placement-bottom text')].map((text) => text.textContent.trim())).toContain(local);
});

const twoSeries = JSON.stringify([
  { key: 'a', label: 'Alpha', color: 'red' },
  { key: 'b', label: 'Beta', color: 'blue' }
]);
const months = [
  { label: 'Jan', a: 1, b: 2 },
  { label: 'Feb', a: 3, b: 1 }
];
const axes = ['Speed', 'Range', 'Cost'].map((label, index) => ({ label, a: index + 1, b: 3 - index }));
const samples = [
  { x: 1, y: 2, s: 'a' },
  { x: 2, y: 1, s: 'b' },
  { x: 3, y: 3, s: 'a' }
];
for (const [type, data, attributes] of [
  ['line', months, 'x="label"'],
  ['area', months, 'x="label"'],
  ['bar', months, ''],
  ['radar', axes, ''],
  ['scatter', samples, 'series-key="s"']
]) {
  test(`the ${type} chart legend removes a hidden series from the plot`, async () => {
    await mount(`<aesir-chart type="${type}" label="Series" style="width: 400px" data='${JSON.stringify(data)}' series='${twoSeries}' ${attributes}></aesir-chart>`);
    const root = document.querySelector('aesir-chart').shadowRoot;
    // Marks drawn in a color. Area gradients are defined for every series, so definitions are left out.
    const painted = (color) =>
      [...root.querySelectorAll('.plot *')].filter((element) => !element.closest('defs') && ['fill', 'stroke', 'style'].some((name) => element.getAttribute(name)?.includes(color))).length;
    await expect.poll(() => root.querySelector('.legend button')).toBeTruthy();
    const alpha = page.elementLocator(root.querySelector('.legend button'));
    await expect.poll(() => painted('red')).toBeGreaterThan(0);

    await alpha.click();
    await expect.poll(() => painted('red')).toBe(0);
    expect(painted('blue')).toBeGreaterThan(0);

    await alpha.click();
    await expect.poll(() => painted('red')).toBeGreaterThan(0);
  });
}

test('a time axis covers both ends of a sparse range and survives empty results', async () => {
  const hour = 3_600_000;
  const from = new Date(2026, 0, 1).getTime();
  const to = from + 24 * hour;
  await mount('<aesir-chart label="CPU" style="width: 800px" animate-window y-min="0" y-max="100"></aesir-chart>');
  const chart = document.querySelector('aesir-chart');
  Object.assign(chart, {
    from,
    to,
    data: [
      { timestamp: from + 12 * hour, value: 25 },
      { timestamp: from + 13 * hour, value: 26 }
    ]
  });
  const coversRange = () => {
    const labels = [...chart.shadowRoot.querySelectorAll('.lc-axis.placement-bottom text')].filter((label) => Number(label.getAttribute('x')) >= 0).map((label) => label.textContent.trim());
    return labels.some((label) => label > '01:00' && label < '10:00') && labels.some((label) => label > '14:00');
  };
  await expect.poll(coversRange).toBe(true);
  chart.data = [];
  await expect.poll(() => chart.shadowRoot.querySelector('.empty-window .plot-message')?.textContent).toBe('No data');
  await expect.poll(coversRange).toBe(true);
  chart.removeAttribute('animate-window');
  await expect.poll(coversRange).toBe(true);
});
