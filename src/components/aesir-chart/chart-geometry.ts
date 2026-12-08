import { curveStep, type CurveFactory } from 'd3-shape';
import type { ChartSample, ChartSeries } from './types.js';

export type Scale = ((value: unknown) => number) & { domain(): unknown[]; bandwidth?: () => number };
export type FlowEntity = { id: unknown; name: string; samples: (ChartSample | undefined)[]; keys: (string | undefined)[] };
export type FlowData = { periods: string[]; entities: FlowEntity[]; columns: number[][]; totals: ChartSample[]; metrics: (ChartSeries & { color: string })[] };
export type FlowLayout = ReturnType<typeof flowLayout>;

export const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

// SVG text is not measured before layout, so label widths are estimated from their length.
export const textWidth = (text: string) => text.length * 6.5;

// A step curve whose first and last steps reach the edges of their categories, so each value spans its whole band.
export const curveStepBands: CurveFactory = (context) => {
  const step = curveStep(context);
  let points: [number, number][] = [];
  return {
    areaStart: () => step.areaStart(),
    areaEnd: () => step.areaEnd(),
    lineStart: () => (points = []),
    point: (x, y) => void points.push([x, y]),
    lineEnd() {
      const half = points.length > 1 ? (points[1][0] - points[0][0]) / 2 : 0;
      const [first, last] = [points[0], points.at(-1)];
      step.lineStart();
      if (first && last) for (const [x, y] of [[first[0] - half, first[1]], ...points, [last[0] + half, last[1]]]) step.point(x, y);
      step.lineEnd();
    }
  };
};

/**
 * Converts an annotation position to pixels on one axis, clamped to its domain. Undefined means it is out of view.
 * `divisor` marks the value axis, whose positions are divided by it; `time` reads category positions as dates.
 */
export function span(axis: Scale, value: unknown, full: [number, number], { divisor, time = false }: { divisor?: number; time?: boolean }): [number, number] | undefined {
  if (value === undefined) return full;
  const ends = (Array.isArray(value) ? value : [value, value]) as unknown[];
  if (axis.bandwidth) {
    const width = axis.bandwidth();
    const starts = ends.map((edge) => (axis.domain().includes(String(edge)) ? axis(String(edge)) : undefined));
    if (!starts.every(finite)) return undefined;
    const [low, high] = [Math.min(...starts), Math.max(...starts)];
    return Array.isArray(value) ? [low, high + width] : [low + width / 2, low + width / 2];
  }
  const toNumber = (edge: unknown) => (divisor ? +(edge as number) / divisor : edge instanceof Date ? +edge : time && typeof edge === 'string' && edge.trim() ? Date.parse(edge) : +(edge as number));
  const domain = axis.domain().map(Number);
  const [min, max] = [Math.min(...domain), Math.max(...domain)];
  const [low, high] = [Math.min(...ends.map(toNumber)), Math.max(...ends.map(toNumber))];
  if (!finite(low) || !finite(high) || high < min || low > max) return undefined;
  const toPixel = (edge: number) => axis(time ? new Date(edge) : edge);
  const pixels = [toPixel(Math.max(low, min)), toPixel(Math.min(high, max))];
  return [Math.min(...pixels), Math.max(...pixels)];
}

export const flowNode = 14;
export const flowGap = 6;
export const flowPanel = 64;

export function flowLayout({ periods, entities, columns, totals, metrics }: FlowData, series: readonly ChartSeries[], width: number, height: number) {
  const below = (key: string | undefined) => key !== undefined && series.find((item) => item.key === key)?.below === true;
  const top = metrics.length ? flowPanel + 32 : 0;
  const step = periods.length > 1 ? (width - flowNode) / (periods.length - 1) : 0;
  const above = columns.map((ids, column) => ids.filter((id) => !below(entities[id].keys[column])).length);
  const maxAbove = Math.max(0, ...above);
  const unit = (height - top - flowGap) / Math.max(1, maxAbove + Math.max(0, ...columns.map((ids, column) => ids.length - above[column])));
  const baseline = top + maxAbove * unit;
  const y = entities.map(() => [] as number[]);
  const blocks = columns.flatMap((ids, column) => {
    const found: { column: number; key: string; y0: number; y1: number; count: number }[] = [];
    ids.forEach((id, index) => {
      const key = entities[id].keys[column]!;
      y[id][column] = index < above[column] ? baseline - (above[column] - index) * unit : baseline + flowGap + (index - above[column]) * unit;
      const last = found.at(-1);
      if (last?.key === key) [last.y1, last.count] = [y[id][column] + unit, last.count + 1];
      else found.push({ column, key, y0: y[id][column], y1: y[id][column] + unit, count: 1 });
    });
    return found;
  });
  const scales = metrics.map(({ key }) => Math.max(0, ...totals.map((row) => row[key]).filter(finite)) || 1);
  return { step, unit, baseline, top, panel: top - 24, y, blocks, scales, x: (column: number) => column * step };
}

// End labels at their last-period blocks, pushed apart where small neighbouring blocks would make them overlap.
export function endLabels(layout: FlowLayout, column: number) {
  let floor = -Infinity;
  return layout.blocks
    .filter((block) => block.column === column)
    .map((block) => {
      floor = Math.max((block.y0 + block.y1) / 2, floor + 14);
      return { key: block.key, y: floor };
    });
}

// A level thread gets a hair of slope: a gradient stroke spans the path's bounding box and draws nothing when it has no height.
export const thread = (start: number, from: number, end: number, to: number) => {
  const middle = (start + end) / 2;
  return `M${start},${from}C${middle},${from} ${middle},${to} ${end},${to + (to === from ? 0.01 : 0)}`;
};

// An entity's route through node centers, with the arrival curve from the top.
export function route(layout: FlowLayout, id: number, keys: (string | undefined)[]) {
  const center = (column: number) => layout.y[id][column] + layout.unit / 2;
  return keys
    .map((key, column) => {
      if (key === undefined) return '';
      const [x, y] = [layout.x(column), center(column)];
      const arrival =
        keys[column - 1] === undefined ? (column ? `M${x - layout.step / 2},${layout.top}C${x - layout.step / 4},${layout.top} ${x - layout.step / 4},${y} ${x},${y}` : `M${x},${y}`) : '';
      const next =
        keys[column + 1] === undefined
          ? ''
          : `C${x + flowNode + (layout.step - flowNode) / 2},${y} ${layout.x(column + 1) - (layout.step - flowNode) / 2},${center(column + 1)} ${layout.x(column + 1)},${center(column + 1)}`;
      return `${arrival}H${x + flowNode}${next}`;
    })
    .join('');
}
