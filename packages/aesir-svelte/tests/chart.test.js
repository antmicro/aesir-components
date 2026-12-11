import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import { AesirChart, chartColors } from '../src/components/aesir-chart/index.js';

test('AesirChart updates the value of a single arc when new data arrives', async () => {
  const { rerender } = render(AesirChart, { type: 'arc', label: 'Completion', unit: '%', data: [{ label: 'Completion', value: 78 }] });
  expect(screen.getByRole('img', { name: 'Completion, 78%' })).toBeTruthy();

  await rerender({ data: [{ label: 'Completion', value: 90 }] });
  expect(screen.getByRole('img', { name: 'Completion, 90%' })).toBeTruthy();
});

test('AesirChart keeps the first descriptor for duplicate series keys', () => {
  render(AesirChart, {
    type: 'bar',
    data: [{ label: 'January', desktop: 24, mobile: 16 }],
    series: [
      { key: 'desktop', label: 'Desktop' },
      { key: 'desktop', label: 'Duplicate desktop' },
      { key: 'mobile', label: 'Mobile' }
    ]
  });

  expect(screen.getAllByText('Desktop')).toHaveLength(1);
  expect(screen.queryByText('Duplicate desktop')).toBeNull();
  expect(screen.getByText('Mobile')).toBeTruthy();
});

const fruit = [
  { year: 2016, basket: 1, fruit: 'apples', value: 820 },
  { year: 2016, basket: 1, fruit: 'bananas', value: 560 },
  { year: 2016, basket: 2, fruit: 'cherries', value: 720 },
  { year: 2017, basket: 1, fruit: 'apples', value: 820 },
  { year: 2017, basket: 1, fruit: 'bananas', value: 1000 },
  { year: 2017, basket: 2, fruit: 'cherries', value: 640 },
  { year: 2018, basket: 1, fruit: 'apples', value: 1600 },
  { year: 2018, basket: 1, fruit: 'bananas', value: 1440 },
  { year: 2018, basket: 2, fruit: 'cherries', value: 960 }
];

test('AesirChart plots a numeric x field instead of timestamps', () => {
  render(AesirChart, { type: 'line', label: 'Apples', x: 'year', data: fruit.filter(({ fruit }) => fruit === 'apples') });

  expect(screen.getByRole('img', { name: 'Apples. Apples. Latest value 1,600.' })).toBeTruthy();
});

test('AesirChart splits long-format rows into series with seriesKey', () => {
  render(AesirChart, {
    type: 'line',
    x: 'year',
    y: 'value',
    seriesKey: 'fruit',
    data: fruit,
    series: [{ key: 'bananas', label: 'Bananas' }]
  });

  const legend = [...document.querySelectorAll('.legend li')].map((item) => item.textContent.trim());
  expect(legend).toEqual(['Bananas', 'apples', 'cherries']);
  expect(screen.getByRole('img', { name: 'Chart, line chart. 3 samples.' })).toBeTruthy();
});

test('AesirChart sums repeated x and series pairs when grouping', () => {
  render(AesirChart, { type: 'bar', label: 'Baskets', x: 'year', seriesKey: (sample) => 'Basket ' + sample.basket, data: fruit });

  const legend = [...document.querySelectorAll('.legend li')].map((item) => item.textContent.trim());
  expect(legend).toEqual(['Basket 1', 'Basket 2']);
  expect(screen.getByRole('img', { name: 'Baskets, bar chart. 3 samples.' })).toBeTruthy();
});

test('AesirChart reads custom x and y fields in category charts', () => {
  render(AesirChart, {
    type: 'pie',
    label: 'Fruit',
    x: 'fruit',
    y: 'sold',
    data: [
      { fruit: 'Apples', sold: 3 },
      { fruit: 'Pears', sold: 2 }
    ]
  });

  const legend = [...document.querySelectorAll('.legend li')].map((item) => item.textContent.trim());
  expect(legend).toEqual(['Apples', 'Pears']);
  expect(screen.getByRole('img', { name: 'Fruit, pie chart. 2 samples.' })).toBeTruthy();
});

test('AesirChart accepts accessor functions and numeric categories', () => {
  render(AesirChart, { type: 'bar', label: 'Total', x: 'year', y: (sample) => sample.value / 10, data: fruit.filter(({ fruit }) => fruit === 'apples') });

  expect(screen.getByRole('img', { name: 'Total, bar chart. 3 samples.' })).toBeTruthy();
});

test('AesirChart derives scatter series from seriesKey', () => {
  render(AesirChart, {
    type: 'scatter',
    x: 'height',
    y: 'weight',
    seriesKey: 'species',
    data: [
      { height: 10, weight: 2, species: 'cat' },
      { height: 60, weight: 30, species: 'dog' },
      { height: 12, weight: 3, species: 'cat' }
    ]
  });

  const legend = [...document.querySelectorAll('.legend li')].map((item) => item.textContent.trim());
  expect(legend).toEqual(['cat', 'dog']);
});

const legendOf = () => [...document.querySelectorAll('.legend li')].map((item) => item.textContent.trim());

test('AesirChart names an empty chart', () => {
  render(AesirChart, { type: 'line', label: 'CPU', data: [] });

  expect(screen.getByRole('img', { name: 'CPU. No data.' })).toBeTruthy();
});

test('AesirChart labels pie slices from matching series entries', () => {
  render(AesirChart, {
    type: 'pie',
    x: 'device',
    data: [
      { device: 'desktop', value: 3 },
      { device: 'mobile', value: 2 }
    ],
    series: [{ key: 'mobile', label: 'Mobile', color: 'red' }]
  });

  expect(legendOf()).toEqual(['desktop', 'Mobile']);
  expect(document.querySelectorAll('.legend .dot')[1].style.background).toBe('red');
});

test('AesirChart lists only the waterfall steps that occur', () => {
  render(AesirChart, {
    type: 'waterfall',
    data: [
      { label: 'Opening', value: 10 },
      { label: 'Sales', value: 5 }
    ]
  });

  expect(legendOf()).toEqual(['Increase']);
});

test('AesirChart draws gaps instead of broken paths for missing long-format values', () => {
  const { container } = render(AesirChart, {
    type: 'line',
    x: 'year',
    seriesKey: 'fruit',
    data: [
      { year: 2016, fruit: 'apples', value: 1 },
      { year: 2017, fruit: 'apples', value: 2 },
      { year: 2017, fruit: 'pears', value: 3 },
      { year: 2018, fruit: 'pears', value: 4 }
    ]
  });

  const paths = [...container.querySelectorAll('path')].map((path) => path.getAttribute('d') ?? '');
  expect(paths.some((d) => d.includes('NaN'))).toBe(false);
});

test('AesirChart legend hides a series and shows it again', async () => {
  render(AesirChart, {
    type: 'line',
    x: 'month',
    data: [
      { month: 'Jan', desktop: 1, mobile: 2 },
      { month: 'Feb', desktop: 3, mobile: 4 }
    ],
    series: [
      { key: 'desktop', label: 'Desktop' },
      { key: 'mobile', label: 'Mobile' }
    ]
  });
  const desktop = screen.getByRole('button', { name: 'Desktop' });
  const mobile = screen.getByRole('button', { name: 'Mobile' });

  await fireEvent.click(desktop);
  expect(desktop.getAttribute('aria-pressed')).toBe('false');

  await fireEvent.click(mobile);
  expect(mobile.getAttribute('aria-pressed')).toBe('true');

  await fireEvent.click(desktop);
  expect(desktop.getAttribute('aria-pressed')).toBe('true');
});

test('AesirChart colors replaces the default palette', () => {
  render(AesirChart, {
    type: 'pie',
    colors: ['red', 'green'],
    data: ['A', 'B', 'C'].map((label) => ({ label, value: 1 }))
  });

  const dots = [...document.querySelectorAll('.legend .dot')].map((dot) => dot.style.background);
  expect(dots).toEqual(['red', 'green', 'red']);
});

test('AesirChart exports the default colors for extending', () => {
  expect(chartColors).toEqual(Array.from({ length: 8 }, (_, index) => `var(--ds-chart-${index + 1})`));
});

test('AesirChart shows a title and description and names the plot after the title', () => {
  render(AesirChart, { type: 'bar', title: 'Visitors', description: 'Last six months', data: [{ label: 'Jan', value: 1 }] });

  expect(screen.getByText('Visitors').className).toContain('title');
  expect(screen.getByText('Last six months')).toBeTruthy();
  expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/^Visitors, bar chart/);
});

test('AesirChart shows a skeleton in place of the plot while loading', () => {
  render(AesirChart, {
    type: 'bar',
    label: 'Revenue',
    series: [
      { key: 'desktop', label: 'Desktop' },
      { key: 'mobile', label: 'Mobile' }
    ],
    data: [{ label: 'January', desktop: 24, mobile: 16 }],
    loading: true
  });

  const placeholder = screen.getByRole('img', { name: 'Revenue. Loading.' });
  expect(placeholder.getAttribute('aria-busy')).toBe('true');
  expect(placeholder.dataset.shape).toBe('bars');
  expect(placeholder.querySelectorAll('.aesir-skeleton').length).toBeGreaterThan(1);
  expect(document.querySelector('.legend')).toBeNull();
});

test('AesirChart matches the loading skeleton to the chart type', () => {
  render(AesirChart, { type: 'pie', label: 'Share', loading: true });
  expect(screen.getByRole('img', { name: 'Share. Loading.' }).dataset.shape).toBe('round');
});

test('AesirChart shows an error message in place of the plot', () => {
  render(AesirChart, { type: 'line', label: 'CPU', data: [{ timestamp: 1_767_225_600_000, value: 28 }], error: 'Could not load metrics.' });

  expect(screen.getByRole('img', { name: 'CPU. Could not load metrics.' }).textContent.trim()).toBe('Could not load metrics.');
  expect(document.querySelector('.plot')).toBeNull();
});

test('AesirChart shows loading before an error', () => {
  render(AesirChart, { label: 'CPU', loading: true, error: 'Could not load metrics.' });
  expect(screen.getByRole('img', { name: 'CPU. Loading.' })).toBeTruthy();
  expect(screen.queryByText('Could not load metrics.')).toBeNull();
});

test('AesirChart lists labelled annotations in its accessible name', () => {
  render(AesirChart, {
    type: 'bar',
    label: 'Visitors',
    data: [
      { label: 'Jan', value: 148 },
      { label: 'Feb', value: 216 }
    ],
    annotations: [{ y: 200, label: 'Target' }, { x: 'Feb' }, { y: [100, 150], label: 'Normal range' }]
  });

  expect(screen.getByRole('img', { name: 'Visitors, bar chart. 2 samples. Marked: Target, Normal range.' })).toBeTruthy();
});

test('AesirChart draws a bar sparkline on a category axis with annotation bands', () => {
  const data = [
    { label: '#1', value: 2 },
    { label: '#2', value: 0 }
  ];
  const annotations = [{ x: ['#1', '#2'], label: 'Active' }];
  render(AesirChart, { type: 'sparkline', bars: true, label: 'Flips', data, annotations });
  expect(screen.getByRole('img', { name: 'Flips, sparkline chart. 2 samples. Marked: Active.' })).toBeTruthy();

  render(AesirChart, { type: 'sparkline', label: 'Trend', x: 'label', data, annotations });
  expect(screen.getByRole('img', { name: /^Trend/ }).getAttribute('aria-label')).not.toContain('Marked');
});

test('AesirChart names a flow chart after its periods', () => {
  const data = [
    { label: 'W1', series: 'open', id: 1 },
    { label: 'W1', series: 'open', id: 2 },
    { label: 'W2', series: 'done', id: 1 },
    { label: 'W2', series: 'open', id: 2 }
  ];
  render(AesirChart, { type: 'flow', label: 'Tickets', data });
  expect(screen.getByRole('group', { name: 'Tickets, flow chart. 2 periods.' })).toBeTruthy();
});

test('AesirChart ignores annotations on charts without axes and invalid entries', () => {
  render(AesirChart, {
    type: 'pie',
    label: 'Share',
    data: [{ label: 'A', value: 1 }],
    annotations: [{ y: 1, label: 'Ignored' }]
  });
  expect(screen.getByRole('img', { name: 'Share, pie chart. 1 samples.' })).toBeTruthy();

  render(AesirChart, {
    type: 'bar',
    label: 'Bars',
    data: [{ label: 'A', value: 1 }],
    annotations: [null, { label: 'No position' }, { y: Number.NaN, label: 'Not a number' }, { y: [1], label: 'Half a band' }]
  });
  expect(screen.getByRole('img', { name: 'Bars, bar chart. 1 samples.' })).toBeTruthy();
});
