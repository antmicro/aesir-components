import { describe, expect, it } from 'vitest';
import { scaleBand, scaleLinear, scaleUtc } from 'd3-scale';
import { line } from 'd3-shape';
import { curveStepBands, endLabels, flowLayout, route, span, thread } from '../src/components/aesir-chart/chart-geometry.js';

describe('curveStepBands', () => {
  it('extends the first and last steps by half a band', () => {
    const path = line().curve(curveStepBands)([
      [0, 0],
      [10, 5],
      [20, 5]
    ]);
    expect(path.startsWith('M-5,0')).toBe(true);
    expect(path.endsWith('25,5')).toBe(true);
  });
});

describe('span', () => {
  const linear = scaleLinear([0, 10], [0, 100]);
  const band = scaleBand(['a', 'b', 'c'], [0, 300]);

  it('spans the whole axis when no position is given', () => {
    expect(span(linear, undefined, [0, 80], {})).toEqual([0, 80]);
  });

  it('places a category on its band center and a range across whole bands', () => {
    expect(span(band, 'b', [0, 300], {})).toEqual([150, 150]);
    expect(span(band, ['a', 'b'], [0, 300], {})).toEqual([0, 200]);
    expect(span(band, 'z', [0, 300], {})).toBeUndefined();
  });

  it('divides value axis positions and clamps them to the domain', () => {
    expect(span(linear, 20, [0, 100], { divisor: 2 })).toEqual([100, 100]);
    expect(span(linear, [5, 50], [0, 100], { divisor: 1 })).toEqual([50, 100]);
    expect(span(linear, 30, [0, 100], { divisor: 1 })).toBeUndefined();
  });

  it('reads date strings on a time axis', () => {
    const time = scaleUtc([new Date('2024-01-01'), new Date('2024-01-03')], [0, 200]);
    expect(span(time, '2024-01-02', [0, 200], { time: true })).toEqual([100, 100]);
  });
});

describe('flow geometry', () => {
  const flow = {
    periods: ['W1', 'W2'],
    entities: [
      { id: 1, name: '1', samples: [], keys: ['open', 'open'] },
      { id: 2, name: '2', samples: [], keys: ['open', 'done'] },
      { id: 3, name: '3', samples: [], keys: [undefined, 'done'] }
    ],
    columns: [
      [0, 1],
      [0, 1, 2]
    ],
    totals: [{}, {}],
    metrics: []
  };
  const layout = flowLayout(flow, [{ key: 'done', label: 'Done', below: true }], 214, 106);

  it('stacks entities above the baseline and below categories under it', () => {
    expect([layout.step, layout.unit, layout.baseline]).toEqual([200, 25, 50]);
    expect(layout.y).toEqual([
      [0, 25],
      [25, 56],
      [undefined, 81]
    ]);
    expect(layout.blocks).toEqual([
      { column: 0, key: 'open', y0: 0, y1: 50, count: 2 },
      { column: 1, key: 'open', y0: 25, y1: 50, count: 1 },
      { column: 1, key: 'done', y0: 56, y1: 106, count: 2 }
    ]);
  });

  it('pushes overlapping end labels apart', () => {
    expect(endLabels(layout, 1)).toEqual([
      { key: 'open', y: 37.5 },
      { key: 'done', y: 81 }
    ]);
    const crowded = { blocks: [0, 2, 4].map((y0) => ({ column: 0, key: String(y0), y0, y1: y0 + 2, count: 1 })) };
    expect(endLabels(crowded, 0).map(({ y }) => y)).toEqual([1, 15, 29]);
  });

  it('gives a level thread a hair of slope', () => {
    expect(thread(0, 5, 10, 5)).toBe('M0,5C5,5 5,5 10,5.01');
  });

  it('routes an arriving entity in from the top', () => {
    expect(route(layout, 2, flow.entities[2].keys)).toBe('M100,0C150,0 150,93.5 200,93.5H214');
  });
});
