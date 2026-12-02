import '../../dist/aesir-html.min.js';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, test } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => document.body.replaceChildren());
const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

describe('HTML presentational component contracts', () => {
  test('chart parses JSON data and updates from properties', async () => {
    await mount(`<aesir-chart label="CPU usage" unit="%" y-min="0" y-max="100" formatvalue="invalid"
      data='[{"timestamp":1767225600000,"value":28},{"timestamp":1767225660000,"value":43}]'></aesir-chart>`);

    const chart = document.querySelector('aesir-chart');
    await expect.element(page.getByRole('img', { name: /CPU usage.*Latest value 43%/ })).toBeVisible();
    const path = () => chart.shadowRoot.querySelector('path[stroke="var(--ds-emphasis-blue)"]')?.getAttribute('d');
    await expect.poll(path).toMatch(/L/);
    const original = path();
    const timestamp = 1767225780000;
    const timeLabel = new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(timestamp);
    chart.data = [
      { timestamp: 1767225600000, value: 28 },
      { timestamp, value: 62 }
    ];
    await expect.element(page.getByRole('img', { name: /Latest value 62%/ })).toBeVisible();
    await expect.poll(path).not.toBe(original);
    await expect.poll(() => [...chart.shadowRoot.querySelectorAll('.lc-axis.placement-bottom text')].map((tick) => tick.textContent)).toContain(timeLabel);

    chart.scale = 2;
    chart.formatValue = (value) => `Raw value ${value}`;
    await expect.element(page.getByRole('img', { name: /Latest value Raw value 62/ })).toBeVisible();
  });

  test('chart clips a fixed timeline and keeps explicit value bounds', async () => {
    await mount('<aesir-chart label="Latency" from="60000" to="120000" y-min="23" y-max="91" curve="monotone"></aesir-chart>');
    const chart = document.querySelector('aesir-chart');
    chart.data = [
      { timestamp: 0, value: 32 },
      { timestamp: 60_000, value: 66 },
      { timestamp: 120_000, value: 49 },
      { timestamp: 180_000, value: 74 }
    ];

    await expect.element(page.getByRole('img', { name: /Latest value 49/ })).toBeVisible();
    const trace = () => chart.shadowRoot.querySelector('path[stroke="var(--ds-emphasis-blue)"]');
    await expect.poll(() => trace()?.getAttribute('d')).toMatch(/C/);
    const clip = trace().getAttribute('clip-path');
    expect(clip).toMatch(/^url\(#.+\)$/);
    expect(chart.shadowRoot.getElementById(clip.slice(5, -1))?.localName).toBe('clipPath');
    const ticks = [...chart.shadowRoot.querySelectorAll('.lc-axis.placement-left text')].map((tick) => Number(tick.textContent.trim()));
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.every((value) => value >= 23 && value <= 91)).toBe(true);
  });

  test('empty state reserves space only for populated icon and action slots', async () => {
    await mount('<aesir-empty-state empty-state-title="No results"></aesir-empty-state>');
    const empty = document.querySelector('aesir-empty-state');
    const section = empty.shadowRoot.querySelector('section');
    const title = section.querySelector('h3');
    const bottomInset = () => section.getBoundingClientRect().bottom - title.getBoundingClientRect().bottom;
    const padding = Number.parseFloat(getComputedStyle(section).paddingBottom);

    expect(getComputedStyle(section.querySelector('.icon')).display).toBe('none');
    await expect.poll(bottomInset).toBeCloseTo(padding);

    const action = document.createElement('button');
    action.slot = 'actions';
    action.textContent = 'Try again';
    empty.append(action);
    await expect.element(page.getByRole('button', { name: 'Try again' })).toBeVisible();

    action.remove();
    await expect.poll(bottomInset).toBeCloseTo(padding);
  });

  test('alert exposes the appropriate live-region role and optional action slot', async () => {
    await mount(
      `<aesir-alert alert-title="Saved" description="Your changes are live" has-action>
        <button slot="action" type="button">Undo</button>
      </aesir-alert>`
    );
    const alert = document.querySelector('aesir-alert');
    await expect.element(page.getByRole('status')).toHaveTextContent('Saved');
    await expect.element(page.getByRole('button', { name: 'Undo' })).toBeInTheDocument();

    alert.variant = 'destructive';
    alert.title = 'Save failed';
    await settle();

    await expect.element(page.getByRole('alert')).toHaveTextContent('Save failed');
  });

  test('progress clamps values and removes determinate semantics while loading', async () => {
    await mount('<aesir-progress label="Upload" value="120" max="80" show-value></aesir-progress>');
    const progress = document.querySelector('aesir-progress');
    const bar = page.getByRole('progressbar', { name: 'Upload' });

    await expect.element(bar).toHaveAttribute('aria-valuenow', '80');
    await expect.element(bar).toHaveAttribute('aria-valuemax', '80');
    progress.indeterminate = true;
    progress.label = 'Loading';
    await settle();

    const loading = page.getByRole('progressbar', { name: 'Loading' });
    await expect.element(loading).not.toHaveAttribute('aria-valuenow');
    await expect.element(loading).not.toHaveAttribute('aria-valuetext');
  });

  test('breadcrumb marks only the final item as the current page', async () => {
    await mount('<aesir-breadcrumb label="Project path"></aesir-breadcrumb>');
    const breadcrumb = document.querySelector('aesir-breadcrumb');
    breadcrumb.items = [{ label: 'Projects', href: '/projects' }, { label: 'Aesir', href: '/projects/aesir' }, { label: 'Settings' }];
    await settle();

    await expect.element(page.getByRole('navigation', { name: 'Project path' })).toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
    await expect.element(page.getByText('Settings', { exact: true })).toHaveAttribute('aria-current', 'page');
  });
});
