<script lang="ts" module>
  import { curveLinearClosed, curveMonotoneX, curveStep, line, type CurveFactory } from 'd3-shape';

  /** Default series colors, from the `--ds-chart-1` to `--ds-chart-8` tokens. Spread them into `colors` to add more. */
  export const chartColors: readonly string[] = Array.from({ length: 8 }, (_, index) => 'var(--ds-chart-' + (index + 1) + ')');

  // A step curve whose first and last steps reach the edges of their categories, so each value spans its whole band.
  const curveStepBands: CurveFactory = (context) => {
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
</script>

<script lang="ts">
  import { scaleTime, scaleUtc } from 'd3-scale';
  import { SvelteSet } from 'svelte/reactivity';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion, Tween } from 'svelte/motion';
  import { ArcChart, AreaChart, Axis, Bar, BarChart, Chart, ChartClipPath, Labels, Layer, LineChart, PieChart, Points, RectClipPath, ScatterChart, Tooltip } from 'layerchart/svg';
  import { autoScale } from 'layerchart';
  import { AesirSkeleton } from '../aesir-skeleton/index.js';
  import type { ChartAccessor, ChartAnnotation, ChartProps, ChartSample } from './types.js';

  let {
    type = 'line',
    data = [],
    series = [],
    x: xProp,
    y: yProp,
    seriesKey,
    entityKey,
    title,
    description,
    label = title ?? 'Chart',
    axisLabel,
    unit = '',
    from,
    to,
    animateWindow = false,
    curve,
    dots = false,
    bars = false,
    labels = false,
    brush = false,
    zoom = false,
    solid = false,
    radarGrid = 'circle',
    radarFill = false,
    arcRange,
    orientation = 'vertical',
    seriesLayout = 'group',
    radiusKey,
    radiusRange,
    yMin,
    yMax,
    scale = 1,
    formatValue,
    colors,
    annotations = [],
    valueColors,
    tooltipLabel,
    onselect,
    selected = $bindable(),
    timeZone,
    loading = false,
    error,
    class: className,
    ...rest
  }: ChartProps = $props();

  type Point = {
    x: Date | string | number;
    value: number;
    values: Record<string, number>;
    category: string;
    key: string;
    color: string;
    start: number;
    end: number;
    seriesKey?: string;
    radius?: number;
    heading?: string;
    samples: ChartSample[];
  };
  type Band = ReturnType<typeof autoScale> & { paddingOuter(padding: number): Band };
  const types = ['line', 'area', 'scatter', 'sparkline', 'bar', 'pie', 'arc', 'radar', 'waterfall', 'flow'];
  // Chart tokens stay distinct from the theme accent, which a user can set to any hue.
  const gain = 'var(--ds-chart-positive)';
  const loss = 'var(--ds-chart-negative)';
  const colorAt = (index: number) => palette[index % palette.length];
  const signColor = (value: number) => (value < 0 ? loss : gain);
  const clock = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const;
  const zone = $derived.by(() => {
    try {
      return timeZone ? new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone : undefined;
    } catch {
      return undefined;
    }
  });
  const dateTime = $derived(
    new Intl.DateTimeFormat('en-GB', { ...clock, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: zone, timeZoneName: zone ? 'short' : undefined })
  );
  const formatTick = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format;
  const formatNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format;
  const formatPlain = new Intl.NumberFormat('en', { maximumFractionDigits: 2, useGrouping: false }).format;
  const tickLabelProps = { fill: 'var(--ds-foreground-muted)', fontSize: 11 };
  // No tick lines; tickLength only sets the gap between the labels and the plot.
  const tick = { tickLabelProps, tickMarks: false, tickLength: 12, tickOcclusion: { padding: 8 } };
  const axisBottom = 30;
  const windowAxisGutter = 18;
  // Shared hover styles: a dashed rule, and plain dots in the series color on lines.
  const hoverRule = { stroke: 'var(--ds-border-hover)', dashArray: '3 3' };
  const hoverPoints = { strokeWidth: 0 };
  const scatterHoverPoints = { stroke: 'var(--ds-background)', strokeWidth: 2 };
  const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
  const timestamp = (value: unknown): value is number => finite(value) && Math.abs(value) <= 8.64e15;
  const word = (value: unknown): value is string => typeof value === 'string' && !!value.trim();
  const palette = $derived(Array.isArray(colors) && colors.some(word) ? colors.filter(word) : chartColors);
  const validDate = (value: unknown): value is Date => value instanceof Date && !Number.isNaN(+value);
  const accessorOr = <T,>(value: ChartAccessor<T> | undefined, fallback?: string): ChartAccessor<T> | undefined => (typeof value === 'function' || word(value) ? value : fallback);
  const read = (sample: ChartSample, accessor: ChartAccessor<unknown> | undefined): unknown =>
    typeof accessor === 'function' ? accessor(sample) : accessor === undefined ? undefined : sample[accessor];
  const xKindOf = (value: Point['x']) => (value instanceof Date ? 'time' : typeof value === 'number' ? 'number' : 'category');
  const divisor = $derived(finite(scale) && scale > 0 ? scale : 1);
  const format = $derived(typeof formatValue === 'function' ? formatValue : (value: number) => formatNumber(value / divisor) + (unit === '%' || !unit ? unit : ' ' + unit));
  const kind = $derived(types.includes(type) ? type : 'line');
  const Renderer = $derived(kind === 'area' ? AreaChart : LineChart);
  const compact = $derived(kind === 'sparkline');
  const barChart = $derived(kind === 'bar' || (compact && bars));
  const timeline = $derived((kind === 'line' || kind === 'area' || compact) && !barChart);
  const xAccessor = $derived(accessorOr(xProp, kind === 'scatter' ? 'x' : timeline ? 'timestamp' : 'label'));
  const yAccessor = $derived(accessorOr(yProp, kind === 'scatter' ? 'y' : 'value'));
  const groupAccessor = $derived(accessorOr(seriesKey, kind === 'flow' ? 'series' : undefined));
  // Long-format data: one row per x and series, split into series by seriesKey.
  // Kinds that draw one mark per series; pie and arc use series entries to style their categories instead.
  const seriesKind = $derived(timeline || barChart || kind === 'radar' || kind === 'scatter' || kind === 'flow');
  const grouped = $derived(groupAccessor !== undefined && seriesKind);
  const groupOf = (sample: ChartSample) => {
    const value = read(sample, groupAccessor ?? 'series');
    return word(value) ? value : finite(value) ? String(value) : undefined;
  };
  const xOf = (sample: ChartSample): Point['x'] | undefined => {
    const raw = read(sample, xAccessor);
    if (kind === 'scatter') return finite(raw) ? raw : undefined;
    if (!timeline) return word(raw) ? raw : finite(raw) ? String(raw) : undefined;
    if (validDate(raw)) return raw;
    // Numbers in the default timestamp field are Unix milliseconds; any other numeric field is a linear axis.
    if (finite(raw)) return xAccessor !== 'timestamp' ? raw : timestamp(raw) ? new Date(raw) : undefined;
    return word(raw) ? raw : undefined;
  };
  const horizontal = $derived(kind === 'bar' && orientation === 'horizontal');
  const radiusField = $derived(kind === 'scatter' && word(radiusKey) ? radiusKey : undefined);
  const declared = $derived.by(() => {
    const seen: Record<string, true | undefined> = Object.create(null);
    return (Array.isArray(series) ? series : []).filter((item) => {
      if (!word(item?.key) || !word(item.label) || seen[item.key]) return false;
      seen[item.key] = true;
      return true;
    });
  });
  const declaredByKey = $derived(new Map(declared.map((item) => [item.key, item])));
  const traces = $derived.by(() => {
    const valid = seriesKind ? declared : [];
    if (grouped) {
      // eslint-disable-next-line svelte/prefer-svelte-reactivity -- Scratch collection inside a derived computation.
      const found = new Set<string>();
      for (const sample of Array.isArray(data) ? data : []) {
        const group = sample && typeof sample === 'object' ? groupOf(sample) : undefined;
        if (group !== undefined) found.add(group);
      }
      const keys = [...valid.map(({ key }) => key).filter((key) => found.has(key)), ...[...found].filter((key) => !declaredByKey.has(key))];
      return keys.map((key, index) => {
        const item = declaredByKey.get(key);
        return { key, label: item?.label ?? key, color: word(item?.color) ? item.color : colorAt(index) };
      });
    }
    return valid.length ? valid.map((item, index) => ({ ...item, color: word(item.color) ? item.color : colorAt(index) })) : [{ key: 'value', label, color: colorAt(0) }];
  });
  // Wide-format data: each series reads its own field of every sample.
  const wide = $derived(!grouped && seriesKind && kind !== 'scatter' && declared.length > 0);
  const traceByKey = $derived(new Map(traces.map((trace) => [trace.key, trace])));
  const pair = (value: unknown, valid: (low: number, high: number) => boolean, fallback: [number, number]): [number, number] =>
    Array.isArray(value) && value.length === 2 && value.every(finite) && valid(value[0], value[1]) ? [value[0], value[1]] : fallback;
  const angles = $derived(pair(arcRange, (start, end) => start !== end && Math.abs(end - start) <= 360, [0, 360]));
  const radii = $derived(pair(radiusRange, (low, high) => low >= 0 && high > low, [3, 14]));

  const points = $derived.by(() => {
    const result: Point[] = [];
    if (kind === 'flow') return result;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- Scratch collection inside a derived computation.
    const merged = new Map<string | number, Point>();
    let axis: string | undefined;
    for (const sample of Array.isArray(data) ? data : []) {
      if (!sample || typeof sample !== 'object') continue;
      const x = xOf(sample);
      if (x === undefined || (axis ??= xKindOf(x)) !== xKindOf(x)) continue;
      const category = typeof x === 'string' ? x : word(sample.label) ? sample.label : String(x);
      const heading = read(sample, accessorOr(tooltipLabel));
      const point = (values: Record<string, number>, value: number): Point => ({
        x,
        values,
        value,
        category,
        key: '',
        color: '',
        start: 0,
        end: 0,
        samples: [sample],
        ...(word(heading) && { heading })
      });
      if (grouped && kind !== 'scatter') {
        const group = groupOf(sample);
        const value = read(sample, yAccessor);
        if (group === undefined || !traceByKey.has(group) || !(finite(value) || (timeline && value === null))) continue;
        const id = typeof x === 'string' ? x : +x;
        let row = merged.get(id);
        if (!row) {
          row = point(Object.create(null), Number.NaN);
          merged.set(id, row);
          result.push(row);
        } else row.samples.push(sample);
        // Repeated x and series pairs are summed, so finer-grained rows aggregate into one value.
        if (finite(value)) row.values[group] = (row.values[group] ?? 0) + value;
        continue;
      }
      const values: Record<string, number> = Object.create(null);
      const sampleValue = wide ? undefined : read(sample, yAccessor);
      if (wide) {
        for (const { key } of traces) {
          if (finite(sample[key])) values[key] = sample[key];
        }
      } else if (kind !== 'scatter' && finite(sampleValue)) {
        values[traces[0].key] = sampleValue;
      }
      const value = kind === 'scatter' ? sampleValue : (values[traces[0].key] ?? Object.values(values)[0]);
      const gap = timeline && (wide ? traces.some(({ key }) => sample[key] === null) : sampleValue === null);
      if (finite(value) ? kind === 'pie' && value <= 0 : !gap) continue;
      const radius = radiusField ? sample[radiusField] : undefined;
      const group = groupOf(sample);
      result.push({
        ...point(values, finite(value) ? value : Number.NaN),
        ...(kind === 'scatter' && { seriesKey: group !== undefined && traceByKey.has(group) ? group : traces[0].key }),
        ...(radiusField && { radius: Math.max(0, finite(radius) ? radius : 0) })
      });
    }
    let total = 0;
    result.forEach((point, index) => {
      if (merged.size) point.value = point.values[traces[0].key] ?? Object.values(point.values)[0] ?? Number.NaN;
      point.key = String(index);
      const style = kind === 'pie' || kind === 'arc' ? declaredByKey.get(point.category) : undefined;
      point.color = word(style?.color) ? style.color : colorAt(index);
      if (style) point.category = style.label;
      point.start = total;
      if (finite(point.value)) total += point.value / divisor;
      point.end = total;
    });
    return timeline && axis !== 'category' ? result.sort((a, b) => +a.x - +b.x) : result;
  });

  type FlowEntity = { id: unknown; samples: (ChartSample | undefined)[]; keys: (string | undefined)[] };
  const entityAccessor = $derived(accessorOr(entityKey, 'id'));
  // Flow rows give an entity's category in a period; rows without an entity hold period totals for the series drawn above the flow.
  const flow = $derived.by(() => {
    const periods: string[] = [];
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- Scratch collections inside a derived computation.
    const byId = new Map<unknown, FlowEntity>();
    const rows: ChartSample[] = [];
    if (kind !== 'flow') return { periods, entities: [], columns: [], totals: rows, metrics: [] };
    for (const sample of Array.isArray(data) ? data : []) {
      const period = sample && typeof sample === 'object' ? xOf(sample) : undefined;
      if (typeof period !== 'string') continue;
      const column = periods.includes(period) ? periods.indexOf(period) : periods.push(period) - 1;
      const id = read(sample, entityAccessor);
      const group = groupOf(sample);
      if (!(word(id) || finite(id))) rows[column] = sample;
      else if (group !== undefined && traceByKey.has(group) && !hidden.has(group)) {
        if (!byId.has(id)) byId.set(id, { id, samples: [], keys: [] });
        byId.get(id)!.samples[column] = sample;
        byId.get(id)!.keys[column] = group;
      }
    }
    const entities = [...byId.values()];
    const totals = periods.map((_, column) => rows[column] ?? {});
    const order = (key: string | undefined) => traces.findIndex((trace) => trace.key === key);
    const columns: number[][] = [];
    // Entities stack by category, then keep their place from the previous period so threads cross as little as possible; arrivals go first.
    for (let column = 0; column < periods.length; column++) {
      const previous = new Map(columns[column - 1]?.map((id, index) => [id, index]));
      const ids = entities.flatMap((entity, id) => (entity.keys[column] === undefined ? [] : [id]));
      columns.push(ids.sort((a, b) => order(entities[a].keys[column]) - order(entities[b].keys[column]) || (previous.get(a) ?? -1) - (previous.get(b) ?? -1)));
    }
    const metrics = declared
      .filter(({ key }) => !traceByKey.has(key) && totals.some((row) => finite(read(row, key))))
      .map((item) => ({ ...item, color: word(item.color) ? item.color : 'var(--ds-foreground-muted)' }));
    return { periods, entities, columns, totals, metrics };
  });
  const flowNode = 14;
  const flowGap = 6;
  const flowPanel = 64;
  // Clears the week's count labels beside the hovered node, so the tooltip never covers them.
  const flowCounts = 40;
  function flowLayout(width: number, height: number) {
    const { periods, entities, columns, totals, metrics } = flow;
    const below = (key: string | undefined) => key !== undefined && declaredByKey.get(key)?.below === true;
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
    const scales = metrics.map(({ key }) => Math.max(0, ...totals.map((row) => read(row, key)).filter(finite)) || 1);
    return { step, unit, baseline, top, panel: top - 24, y, blocks, scales, x: (column: number) => column * step };
  }
  type FlowLayout = ReturnType<typeof flowLayout>;
  // Room for the longest category label at the right edge, estimated from its length since SVG text is not measured before layout.
  const flowLabelWidth = $derived(12 + 6.5 * Math.max(0, ...traces.map(({ label }) => label.length)));
  // End labels at their last-period blocks, pushed apart where small neighbouring blocks would make them overlap.
  function endLabels(layout: FlowLayout) {
    let floor = -Infinity;
    return layout.blocks
      .filter((block) => block.column === flow.periods.length - 1)
      .map((block) => {
        floor = Math.max((block.y0 + block.y1) / 2, floor + 14);
        return { key: block.key, y: floor };
      });
  }
  // A level thread gets a hair of slope: a gradient stroke spans the path's bounding box and draws nothing when it has no height.
  const thread = (start: number, from: number, end: number, to: number) => {
    const middle = (start + end) / 2;
    return `M${start},${from}C${middle},${from} ${middle},${to} ${end},${to + (to === from ? 0.01 : 0)}`;
  };
  // The pinned or hovered entity's route through node centers, with the arrival curve from the top.
  function route(layout: FlowLayout, id: number) {
    const { keys } = flow.entities[id];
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
  let flowColumn = $state<number>();
  let flowHover = $state<number>();
  let flowFocused = $state(false);
  // The pin is kept by entity id, so it survives data changes that reorder or drop entities.
  const flowPinned = $derived.by(() => {
    const index = selected === undefined ? -1 : flow.entities.findIndex((entity) => String(entity.id) === String(selected));
    return index < 0 ? undefined : index;
  });
  const flowActive = $derived(flowHover ?? flowPinned);
  function flowPin(id: number | undefined, column: number) {
    selected = id === undefined || id === flowPinned ? undefined : (flow.entities[id].id as string | number);
    if (selected === undefined || id === undefined) return;
    const { keys, samples } = flow.entities[id];
    onselect?.({ x: flow.periods[column], series: keys[column], samples: samples.filter((sample) => sample !== undefined) });
  }
  // Arrow keys move between periods and between the entities of a period; Enter pins and Escape unpins.
  function flowKey(event: KeyboardEvent) {
    const last = flow.periods.length - 1;
    let column = flowColumn ?? 0;
    let id = flowHover;
    const position = id === undefined ? 0 : Math.max(0, flow.columns[column].indexOf(id));
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      column = Math.max(0, Math.min(last, column + (event.key === 'ArrowLeft' ? -1 : 1)));
      if (id === undefined || !flow.columns[column].includes(id)) id = flow.columns[column][Math.min(position, flow.columns[column].length - 1)];
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const ids = flow.columns[column];
      id = ids[Math.max(0, Math.min(ids.length - 1, position + (event.key === 'ArrowUp' ? -1 : 1)))];
    } else if (event.key === 'Enter' || event.key === ' ') flowPin(id, column);
    else if (event.key === 'Escape' && selected !== undefined) selected = undefined;
    else return;
    event.preventDefault();
    [flowColumn, flowHover] = [column, id];
  }
  function flowPoint(event: MouseEvent, layout: FlowLayout) {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const [px, py] = [event.clientX - box.left, event.clientY - box.top];
    const column = Math.max(0, Math.min(flow.periods.length - 1, Math.round((px - flowNode / 2) / (layout.step || 1))));
    const reach = Math.max(4, layout.unit);
    const id = flow.columns[column]?.find((item) => Math.abs(layout.y[item][column] + layout.unit / 2 - py) <= reach);
    return { column, id };
  }
  const flowName = (id: number) => {
    const entity = flow.entities[id];
    const heading = entity.samples.map((sample) => (sample ? read(sample, accessorOr(tooltipLabel)) : undefined)).find(word);
    return heading ?? String(entity.id);
  };

  // Each series of a bar sparkline as one path, stacked or side by side like the bars it replaces.
  function sparkPaths({ xScale, yScale }: { xScale: Scale; yScale: Scale }) {
    const band = xScale.bandwidth?.() ?? 0;
    const width = stacked ? band : band / plotted.length;
    const bases = points.map(() => [0, 0]);
    return plotted.map((trace, index) =>
      points
        .map((point, column) => {
          const value = trace.value(point) ?? 0;
          if (!value) return '';
          const side = value < 0 ? 1 : 0;
          const base = stacked ? bases[column][side] : 0;
          if (stacked) bases[column][side] += value;
          const x = xScale(point.x) + (stacked ? 0 : index * width);
          return `M${x},${yScale(base)}V${yScale(base + value)}h${width}V${yScale(base)}Z`;
        })
        .join('')
    );
  }

  const first = $derived(points.some(({ value }) => finite(value)) ? points[0] : undefined);
  const last = $derived(points.at(-1));
  const xKind = $derived(first ? xKindOf(first.x) : 'time');
  const timeCurve = $derived(curve === 'monotone' ? curveMonotoneX : curve === 'step' ? (xKind === 'category' ? curveStepBands : curveStep) : undefined);
  const continuous = $derived(timeline && xKind !== 'category');
  const bound = (value: unknown): value is number => (xKind === 'time' ? timestamp(value) : xKind === 'number' && finite(value));
  const start = $derived(continuous ? (bound(from) ? from : Number(first?.x)) : 0);
  const end = $derived(continuous ? (bound(to) && to > start ? to : Number(last?.x)) : 0);
  const fixedWindow = $derived(continuous && end > start && (bound(from) || bound(to)));
  const latest = $derived(points.filter(({ x, value }) => finite(value) && (!fixedWindow || (+x >= start && +x <= end))).at(-1));
  const slideWindow = $derived(animateWindow && xKind === 'time' && fixedWindow && bound(from) && bound(to) && to > from);
  const windowMotion = Tween.of(() => (slideWindow ? [start, end] : [0, 0]), {
    duration: (previous) => (slideWindow && previous[1] > previous[0] && !prefersReducedMotion.current ? 240 : 0),
    easing: cubicOut
  });
  const emptyWindow = $derived(xKind === 'time' && fixedWindow && !compact && !latest);
  const [visibleStart, visibleEnd] = $derived(slideWindow && !emptyWindow ? windowMotion.current : [start, end]);
  const dailyLabels = $derived(visibleEnd - visibleStart > 86_400_000);
  const timeFormat = $derived(new Intl.DateTimeFormat('en', { ...(dailyLabels ? { month: 'short', day: 'numeric' } : clock), timeZone: zone }).format);
  const timeScale = $derived(xKind === 'time' ? (zone ? scaleUtc() : scaleTime()) : undefined);
  const distinctDays = (dates: Date[]) => dates.filter((date, index) => !index || timeFormat(date) !== timeFormat(dates[index - 1]));
  const formatX = (value: Point['x']) => (value instanceof Date ? timeFormat(value) : typeof value === 'number' ? (Math.abs(value) >= 1e5 ? formatTick(value) : formatPlain(value)) : value);
  // Whole-number axes such as years would otherwise get fractional ticks.
  const integerTicks = $derived(
    xKind === 'number' && points.every(({ x }) => Number.isInteger(x)) ? (axisScale: { ticks?(): unknown[] }) => (axisScale.ticks?.() ?? []).filter(Number.isInteger) : undefined
  );
  // The axis can generate sub-day ticks even when the labels only show dates.
  const axisTicks = $derived(
    timeScale && dailyLabels
      ? (scale: { range(): unknown[]; ticks?(count: number): Date[] }) => {
          const [left, right] = scale.range().map(Number);
          return distinctDays(scale.ticks?.(Math.round(Math.abs(right - left) / 80) || 1) ?? []);
        }
      : integerTicks
  );
  const caption = $derived(axisLabel ?? (title ? undefined : unit ? label + ' (' + unit + ')' : label));
  const xDomain = $derived(continuous && visibleEnd > visibleStart ? [visibleStart, visibleEnd].map((value) => (xKind === 'time' ? new Date(value) : value)) : undefined);
  const yDomain = $derived(finite(yMin) && finite(yMax) && yMax > yMin ? [yMin, yMax] : undefined);
  const clipId = $props.id();
  const timelineXPadding = $derived(!compact && continuous && !bound(from) && !bound(to) ? [12, 12] : undefined);
  // Category lines run edge to edge: a negative outer padding puts the first and last band centers on the plot edges. Steps keep whole bands.
  const categoryScale = $derived(timeline && xKind === 'category' && curve !== 'step' && points.length > 1 ? (autoScale(['']) as Band).paddingOuter(-0.5) : undefined);
  const timelineYPadding = $derived(
    timeline && !compact && !yDomain
      ? [points.some(({ values }) => Object.values(values).some((value) => value < 0)) ? 12 : 0, points.some(({ values }) => Object.values(values).some((value) => value > 0)) ? 12 : 0]
      : undefined
  );
  const stacked = $derived((barChart || kind === 'area') && (seriesLayout === 'stack' || seriesLayout === 'stackExpand') && traces.length > 1);
  const expanded = $derived(stacked && seriesLayout === 'stackExpand');
  // stackDiverging stacks negative values below zero instead of end to end with the positive ones.
  const layout = $derived(stacked ? (expanded ? 'stackExpand' : 'stackDiverging') : barChart ? 'group' : 'overlap');
  const valueDomain = $derived(expanded ? undefined : yDomain);
  const formatValueTick = $derived(expanded ? (value: number) => Math.round(value * 100) + '%' : (value: number) => formatTick(value) + (unit === '%' ? '%' : ''));
  const valueAxis = $derived({ format: formatValueTick, ticks: 4, ...tick });
  const plotClip = $derived(fixedWindow || (timeline && yDomain && !expanded) ? 'url(#' + clipId + ')' : undefined);
  // Missing values are null so lines show a gap; stacks treat them as zero.
  const hidden = new SvelteSet<string>();
  // Value colors become one vertical gradient in plot coordinates, shared by the line, its fill and its dots.
  const valueStops = $derived(
    timeline && traces.length === 1 && Array.isArray(valueColors)
      ? valueColors
          .filter((stop) => finite(stop?.value) && word(stop.color))
          .map(({ value, color }) => ({ value: value / divisor, color }))
          .sort((a, b) => a.value - b.value)
      : []
  );
  const valueFill = $derived(valueStops.length ? 'url(#' + clipId + '-value)' : undefined);
  // The color at a plotted value, blended in sRGB like the SVG gradient, for HTML such as tooltip dots.
  function colorAtValue(value: number) {
    const next = valueStops.findIndex((stop) => stop.value > value);
    if (next === 0) return valueStops[0].color;
    if (next === -1) return valueStops.at(-1)!.color;
    const [low, high] = [valueStops[next - 1], valueStops[next]];
    return 'color-mix(in srgb, ' + high.color + ' ' + Math.round(((value - low.value) / (high.value - low.value)) * 100) + '%, ' + low.color + ')';
  }
  const valueColor = (raw: number) => colorAtValue(raw / divisor);
  // Area fills keep the value colors and fade out toward the baseline, like the default fill.
  // Color and opacity both change linearly between these values, so stops at each of them reproduce the blend exactly.
  function fadeStops(low: number, high: number) {
    const top = Math.min(high, Math.max(...points.map(({ value }) => value / divisor).filter(finite)));
    const values = [low, high, top, ...valueStops.map(({ value }) => value)].filter((value) => value >= low && value <= high);
    return [...new Set(values)]
      .sort((a, b) => a - b)
      .map((value) => ({
        offset: high > low ? (value - low) / (high - low) : 0,
        color: colorAtValue(value),
        opacity: top > low ? 0.3 * Math.min(1, (value - low) / (top - low)) : 0.3
      }));
  }
  const toggleable = $derived(seriesKind && traces.length > 1);
  function select(point: Point | undefined) {
    if (point && finite(point.value) && onselect) onselect({ x: point.x, samples: point.samples });
  }
  const selectable = $derived(onselect ? { onclick: (_: MouseEvent, { data }: { data: Point }) => select(data) } : true);
  const names = $derived(
    traces.map(({ key, label, color }) => ({
      key,
      label,
      color,
      value: (point: Point) => (finite(point.values[key]) ? point.values[key] / divisor : stacked ? 0 : null)
    }))
  );
  // Hidden series are left out instead of using LayerChart's selection, which doesn't re-sync once all are shown again.
  const shown = $derived(names.filter(({ key }) => !hidden.has(key)));
  // Series marked as secondary become a line on their own value axis on the right of a vertical bar chart.
  const secondaryKeys = $derived(new Set(kind === 'bar' && !horizontal ? declared.filter(({ axis }) => axis === 'secondary').map(({ key }) => key) : []));
  const secondary = $derived(names.some(({ key }) => !secondaryKeys.has(key)) ? shown.filter(({ key }) => secondaryKeys.has(key)) : []);
  const plotted = $derived(secondary.length ? shown.filter(({ key }) => !secondaryKeys.has(key)) : shown);
  const secondaryDomain = $derived.by(() => {
    const values = points.flatMap((point) => secondary.map(({ value }) => value(point)).filter(finite));
    return [Math.min(0, ...values), Math.max(0, ...values)];
  });
  // Single-series bars turn red below zero, like waterfall decreases.
  const signed = $derived(barChart && traces.length === 1 && points.some(({ value }) => value < 0));
  const showDots = $derived((dots && (timeline || kind === 'radar')) || (timeline && points.length === 1));
  const showLabels = $derived(labels && (kind === 'bar' || kind === 'line' || kind === 'area'));
  function toggle(key: string) {
    if (hidden.has(key)) hidden.delete(key);
    else if (shown.length > 1) hidden.add(key);
  }
  const scatterSeries = $derived(kind === 'scatter' ? traces.filter(({ key }) => !hidden.has(key)).map((trace) => ({ ...trace, data: points.filter((point) => point.seriesKey === trace.key) })) : []);
  const y = $derived(kind === 'waterfall' ? ['start', 'end'] : plotted.length === 1 ? plotted[0].value : plotted.map((item) => item.value));
  // Annotations are drawn from the chart's own scales, so values follow `scale` and categories sit on band centers.
  type Scale = ((value: unknown) => number) & { domain(): unknown[]; bandwidth?: () => number };
  type SecondaryScale = ((value: number) => number) & { domain(domain: number[]): SecondaryScale; range(range: [number, number]): SecondaryScale; nice(): SecondaryScale };
  type Mark = { key: string; label?: string; color: string; band: boolean; hatch: boolean; x: [number, number]; y: [number, number] };
  const annotationKinds = ['line', 'area', 'bar', 'waterfall', 'scatter'];
  const position = (value: unknown) => finite(value) || validDate(value) || word(value);
  const annotationAt = (value: unknown) => position(value) || (Array.isArray(value) && value.length === 2 && value.every(position));
  const marks = $derived(
    (barChart || annotationKinds.includes(kind)) && Array.isArray(annotations)
      ? annotations
          .filter((item): item is ChartAnnotation => !!item && typeof item === 'object' && (annotationAt(item.x) || annotationAt(item.y)) && (item.y === undefined || !expanded))
          .map((item, index) => ({
            key: String(index),
            label: word(item.label) ? item.label : undefined,
            color: word(item.color) ? item.color : 'var(--ds-foreground-muted)',
            band: Array.isArray(item.x) || Array.isArray(item.y),
            hatch: item.pattern === 'hatch',
            at: { x: item.x, y: item.y }
          }))
      : []
  );
  // Converts an annotation position to pixels on one scale, clamped to its domain. Undefined means it is out of view.
  function span(scale: Scale, value: unknown, full: [number, number], valueAxis: boolean): [number, number] | undefined {
    if (value === undefined) return full;
    const ends = (Array.isArray(value) ? value : [value, value]) as unknown[];
    if (scale.bandwidth) {
      const width = scale.bandwidth();
      const starts = ends.map((end) => (scale.domain().includes(String(end)) ? scale(String(end)) : undefined));
      if (!starts.every(finite)) return undefined;
      const [low, high] = [Math.min(...starts), Math.max(...starts)];
      return Array.isArray(value) ? [low, high + width] : [low + width / 2, low + width / 2];
    }
    const read = (end: unknown) => (valueAxis ? +(end as number) / divisor : end instanceof Date ? +end : xKind === 'time' && word(end) ? Date.parse(end) : +(end as number));
    const domain = scale.domain().map(Number);
    const [min, max] = [Math.min(...domain), Math.max(...domain)];
    const [low, high] = [Math.min(...ends.map(read)), Math.max(...ends.map(read))];
    if (!finite(low) || !finite(high) || high < min || low > max) return undefined;
    const toPixel = (end: number) => scale(xKind === 'time' && !valueAxis ? new Date(end) : end);
    const pixels = [toPixel(Math.max(low, min)), toPixel(Math.min(high, max))];
    return [Math.min(...pixels), Math.max(...pixels)];
  }
  function placeMarks(context: { xScale: Scale; yScale: Scale; width: number; height: number }): Mark[] {
    const valueScale = horizontal ? context.xScale : context.yScale;
    const categoryScale = horizontal ? context.yScale : context.xScale;
    return marks.flatMap(({ at, ...mark }) => {
      const value = span(valueScale, at.y, horizontal ? [0, context.width] : [0, context.height], true);
      const category = span(categoryScale, at.x, horizontal ? [0, context.height] : [0, context.width], false);
      if (!value || !category) return [];
      return [{ ...mark, x: horizontal ? value : category, y: horizontal ? category : value }];
    });
  }
  // Labels sit beside vertical marks, above horizontal lines, and inside bands. One that would overlap an earlier label is left out.
  function placeLabels(context: Parameters<typeof placeMarks>[0], placed: Mark[]) {
    const kept: { left: number; right: number; top: number; bottom: number }[] = [];
    return placed.flatMap(({ key, label, color, band, x, y }) => {
      // A sparkline has no room for labels, which stay in its accessible name.
      if (!label || compact) return [];
      const start = x[0] === x[1] || (band && (x[0] > 0 || x[1] < context.width));
      const position = { x: start ? x[0] + 4 : x[1] - 4, y: band || x[0] === x[1] ? y[0] + 12 : y[0] - 4 };
      const width = label.length * 6.5;
      const box = { left: start ? position.x : position.x - width, right: start ? position.x + width : position.x, top: position.y - 10, bottom: position.y + 3 };
      if (kept.some((other) => box.left < other.right + 4 && box.right > other.left - 4 && box.top < other.bottom && box.bottom > other.top)) return [];
      kept.push(box);
      return [{ key, label, color, ...position, anchor: start ? 'start' : 'end' }];
    });
  }
  const markedLabels = $derived(marks.flatMap(({ label }) => (label ? [label] : [])));

  const axes = $derived({
    data: points,
    x: 'x',
    y,
    xDomain,
    yDomain: valueDomain,
    ...(valueDomain && { yNice: false }),
    padding: compact ? 8 : { top: 8, right: slideWindow ? windowAxisGutter : categoryScale ? 16 : secondary.length ? 38 : 0, bottom: axisBottom, left: unit === '%' ? 45 : 38 },
    axis: !compact,
    rule: false,
    grid: !compact && { x: false, y: true, stroke: 'var(--ds-border)' },
    belowMarks: marks.some(({ band }) => band) ? underlay : undefined,
    aboveMarks: showDots || showLabels || marks.length || secondary.length ? overlay : undefined,
    tooltipContext: selectable,
    tooltip
  });
  const axisProps = $derived({ xAxis: { ...tick, format: formatX }, yAxis: valueAxis });
  const legend = $derived.by(() => {
    if (kind === 'pie' || (kind === 'arc' && points.length > 1)) return points.map(({ key, category, color }) => ({ key, label: category, color }));
    if (kind !== 'waterfall') return traces.length > 1 ? traces : [];
    return [
      { key: 'gain', label: 'Increase', color: gain, shown: points.some(({ value }) => value >= 0) },
      { key: 'loss', label: 'Decrease', color: loss, shown: points.some(({ value }) => value < 0) }
    ].filter(({ shown }) => shown);
  });
  const min = $derived(yDomain?.[0] ?? 0);
  // Arcs default to a 0–100 scale and grow to fit larger values instead of clamping them.
  const max = $derived(yDomain?.[1] ?? Math.max(100, ...points.map(({ value }) => value / divisor)));
  const ratio = (value: number) => Math.max(0, Math.min(1, (value / divisor - min) / (max - min)));
  const arcSeries = $derived(
    kind === 'arc'
      ? points.map((point, index) => {
          const step = Math.min(0.22, 0.58 / points.length);
          const outerRadius = 1 - index * step;
          return { key: point.key, label: point.category, color: point.color, data: [point], props: { outerRadius, innerRadius: 1 - (step * 0.55) / outerRadius } };
        })
      : []
  );

  const name = $derived.by(() => (markedLabels.length ? summary + ' Marked: ' + markedLabels.join(', ') + '.' : summary));
  const summary = $derived.by(() => {
    if (timeline && traces.length === 1)
      return label + (xKind === 'time' ? ' over time. ' : '. ') + caption + '. ' + (latest ? 'Latest value ' + format(latest.value) + '.' : 'No samples in this range.');
    if (kind === 'flow') return label + ', flow chart. ' + flow.periods.length + ' periods.';
    if (kind === 'arc' && points.length === 1) return label + ', ' + format(first?.value ?? 0);
    if (kind === 'radar' && traces.length === 1) return label + '. ' + points.map((point) => point.category + ' ' + format(point.value)).join(', ') + '.';
    return label + ', ' + kind + ' chart. ' + points.length + ' samples.';
  });

  // Loading placeholders follow the outline of each chart type: bars, a circle, or a plot-sized block.
  const skeletonShape = $derived(barChart || kind === 'waterfall' ? 'bars' : kind === 'pie' || kind === 'arc' || kind === 'radar' ? 'round' : 'block');
  const skeletonBars = [55, 80, 40, 95, 65, 75, 50];

  function windowTicks(width: number) {
    const span = end - start;
    const step = span > 86_400_000 ? 86_400_000 : 60_000;
    const interval = Math.max(1, Math.ceil(span / step / Math.max(1, width / 40))) * step;
    // Keep the cadence fixed as the window moves, so existing tick labels keep their positions in time.
    const dates: Date[] = [];
    const firstTick = Math.ceil(start / interval) * interval;
    for (let tick = firstTick; tick <= end; tick += interval) dates.push(new Date(tick));
    if (!dates.length) dates.push(new Date(start));
    return dailyLabels ? distinctDays(dates) : dates;
  }
</script>

{#snippet windowAxes({ context }: { context: { width: number; height: number } })}
  <Axis placement="left" {...valueAxis} />
  <RectClipPath x={-windowAxisGutter} y={context.height} width={context.width + windowAxisGutter * 2} height={axisBottom}>
    <Axis placement="bottom" ticks={windowTicks(context.width)} format={timeFormat} {...tick} />
  </RectClipPath>
{/snippet}

{#snippet plotDefs()}
  {#if plotClip}<ChartClipPath id={clipId} />{/if}
  {#if kind === 'area'}
    <defs>
      {#each names as trace, index (trace.key)}
        <linearGradient id={clipId + '-fill-' + index} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style:stop-color={trace.color} style:stop-opacity={stacked ? 0.45 : 0.3} />
          <stop offset="100%" style:stop-color={trace.color} style:stop-opacity={stacked ? 0.08 : 0} />
        </linearGradient>
      {/each}
    </defs>
  {/if}
{/snippet}

{#snippet underlay({ context }: { context: Parameters<typeof placeMarks>[0] })}
  {@render plotDefs()}
  {#if valueFill}
    {@const domain = context.yScale.domain().map(Number)}
    {@const [low, high] = [Math.min(...domain), Math.max(...domain)]}
    <defs>
      <linearGradient id={clipId + '-value'} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={context.yScale(low)} y2={context.yScale(high)}>
        {#each valueStops as stop, index (index)}
          <stop offset={high > low ? Math.max(0, Math.min(1, (stop.value - low) / (high - low))) : 0} style:stop-color={stop.color} />
        {/each}
      </linearGradient>
      {#if kind === 'area'}
        <linearGradient id={clipId + '-value-fill'} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={context.yScale(low)} y2={context.yScale(high)}>
          {#each fadeStops(low, high) as stop (stop.offset)}
            <stop offset={stop.offset} style:stop-color={stop.color} style:stop-opacity={stop.opacity} />
          {/each}
        </linearGradient>
      {/if}
    </defs>
  {/if}
  {#each placeMarks(context) as mark (mark.key)}
    {#if mark.band}
      {#if mark.hatch}
        <pattern id={clipId + '-hatch-' + mark.key} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line y2="6" stroke={mark.color} stroke-opacity="0.4" />
        </pattern>
      {/if}
      <rect
        class="annotation"
        x={mark.x[0]}
        y={mark.y[0]}
        width={Math.max(0, mark.x[1] - mark.x[0])}
        height={Math.max(0, mark.y[1] - mark.y[0])}
        fill={mark.hatch ? 'url(#' + clipId + '-hatch-' + mark.key + ')' : mark.color}
        fill-opacity={mark.hatch ? 1 : 0.1}
      />
    {/if}
  {/each}
{/snippet}

{#snippet overlay({ context }: { context: Parameters<typeof placeMarks>[0] })}
  {@const placed = placeMarks(context)}
  {#each placed as mark (mark.key)}
    {#if !mark.band}
      <line class="annotation" x1={mark.x[0]} x2={mark.x[1]} y1={mark.y[0]} y2={mark.y[1]} stroke={mark.color} stroke-dasharray="4 4" />
    {/if}
  {/each}
  {#each placeLabels(context, placed) as text (text.key)}
    <text class="annotation annotation-label" x={text.x} y={text.y} text-anchor={text.anchor} fill={text.color}>{text.label}</text>
  {/each}
  {#if secondary.length}
    {@const scale = (autoScale(secondaryDomain) as SecondaryScale).domain(secondaryDomain).range([context.height, 0]).nice()}
    {@const center = (point: Point) => context.xScale(point.x) + (context.xScale.bandwidth?.() ?? 0) / 2}
    <Axis placement="right" {scale} {...valueAxis} format={formatTick} />
    {#each secondary as trace (trace.key)}
      {@const defined = points.filter((point) => finite(trace.value(point)))}
      <path
        class="secondary"
        d={line<Point>()
          .x(center)
          .y((point) => scale(trace.value(point)!))(defined)}
        stroke={trace.color}
      />
      {#each defined as point (point.key)}
        <circle cx={center(point)} cy={scale(trace.value(point)!)} r="3" fill={trace.color} />
      {/each}
    {/each}
  {/if}
  {#each plotted as trace (trace.key)}
    <!-- Series props override Points' fill (an area's gradient), so the color goes in style. -->
    {#if showDots}<Points seriesKey={trace.key} r={3} style={'fill: ' + (valueFill ?? trace.color) + '; fill-opacity: 1'} {...hoverPoints} />{/if}
    {#if showLabels}
      <Labels seriesKey={trace.key} placement={stacked ? 'inside' : 'outside'} offset={6} format={formatValueTick} fill="var(--ds-foreground-muted)" class="value-label" />
    {/if}
  {/each}
{/snippet}

{#snippet signedBars()}
  {#each points as point (point.key)}
    <Bar data={point} fill={point.value < 0 ? loss : traces[0].color} radius={3} rounded="edge" />
  {/each}
{/snippet}

<!-- Hundreds of sparklines can share a page, so each series is one path instead of a component per bar. -->
{#snippet sparkBars({ context }: { context: { xScale: Scale; yScale: Scale } })}
  {#each sparkPaths(context) as d, index (plotted[index].key)}
    <path {d} fill={plotted[index].color} />
  {/each}
{/snippet}

{#snippet tooltipRow(color: string, name: string, value: number)}
  <div class="metric-tooltip-value">
    <span class="dot" style:background={color} aria-hidden="true"></span>
    <span>{name}</span>
    <strong>{format(value)}</strong>
  </div>
{/snippet}

{#snippet tooltip()}
  <!-- A sparkline is too short to hold its tooltip, so it keeps to the window and flips above near the bottom edge. -->
  <Tooltip.Root portal={false} variant="none" contained={compact ? 'window' : 'container'}>
    {#snippet children({ data })}
      <div class="metric-tooltip">
        {#if data.heading}
          <span class="axis-label">{data.heading}</span>
        {:else if data.x instanceof Date}
          <time datetime={data.x.toISOString()}>{dateTime.format(data.x)}</time>
        {:else if kind === 'scatter'}
          <span class="axis-label">{typeof xAccessor === 'string' && xAccessor !== 'x' ? xAccessor : 'X'} {formatX(data.x)}</span>
        {:else if typeof data.x === 'number'}
          <span class="axis-label">{formatX(data.x)}</span>
        {:else if typeof data.x === 'string' && traces.length > 1}
          <span class="axis-label">{data.category}</span>
        {/if}
        {#if kind === 'pie' || kind === 'arc' || kind === 'waterfall'}
          {@render tooltipRow(kind === 'waterfall' ? signColor(data.value) : data.color, data.category, data.value)}
        {:else if kind === 'scatter'}
          {@const trace = traceByKey.get(data.seriesKey) ?? traces[0]}
          {@render tooltipRow(trace.color, trace.label, data.value)}
          {#if radiusField}<span class="axis-label">{radiusField} · {formatNumber(data.radius)}</span>{/if}
        {:else}
          {#each traces as trace (trace.key)}
            {#if finite(data.values?.[trace.key]) && !hidden.has(trace.key)}
              {@render tooltipRow(
                valueFill ? valueColor(data.values[trace.key]) : trace.color,
                traces.length === 1 && typeof data.x === 'string' ? data.category : trace.label,
                data.values[trace.key]
              )}
            {/if}
          {/each}
        {/if}
      </div>
    {/snippet}
  </Tooltip.Root>
{/snippet}

<div {...rest} class={['aesir-chart', className]} data-chart-type={kind}>
  {#if title || description}
    <header class="header">
      {#if title}<p class="title">{title}</p>{/if}
      {#if description}<p class="description">{description}</p>{/if}
    </header>
  {/if}
  <div class="chart">
    {#if !compact && caption}<p class="axis-label" aria-hidden="true">{caption}</p>{/if}
    {#if loading}
      <div class="plot-state" role="img" aria-label={label + '. Loading.'} aria-busy="true" data-shape={skeletonShape} data-orientation={horizontal ? 'horizontal' : undefined}>
        {#if skeletonShape === 'bars'}
          {#each skeletonBars as size, index (index)}
            <AesirSkeleton radius="sm" {...horizontal ? { width: size + '%' } : { height: size + '%' }} />
          {/each}
        {:else}
          <AesirSkeleton radius={skeletonShape === 'round' ? 'full' : 'lg'} />
        {/if}
      </div>
    {:else if word(error)}
      <p class="empty-text" data-state="error" role="img" aria-label={label + '. ' + error}>{error}</p>
    {:else if kind === 'flow' ? !flow.entities.length : !first && !emptyWindow}
      <p class="empty-text" role="img" aria-label={label + '. No data.'}>No data</p>
    {:else}
      <div class="plot" role={kind === 'flow' ? 'group' : 'img'} aria-label={name}>
        {#if emptyWindow}
          <Chart data={[]} xScale={timeScale} {xDomain} yDomain={yDomain ?? [0, 1]} padding={axes.padding}>
            {#snippet children({ context })}
              <Layer>
                {@render windowAxes({ context })}
              </Layer>
            {/snippet}
          </Chart>
          <p class="empty-window">No data</p>
        {:else if kind === 'flow'}
          <Chart data={flow.entities} padding={{ top: 8, right: flowLabelWidth, bottom: axisBottom, left: 0 }}>
            {#snippet children({ context })}
              {@const layout = flowLayout(context.width, context.height)}
              <Layer>
                <defs>
                  {#each traces as source, from (source.key)}
                    {#each traces as target, to (target.key)}
                      <linearGradient id={clipId + '-flow-' + from + '-' + to}>
                        <stop offset="0" style:stop-color={source.color} />
                        <stop offset="1" style:stop-color={target.color} />
                      </linearGradient>
                    {/each}
                  {/each}
                  {#each traces as trace, index (trace.key)}
                    <linearGradient id={clipId + '-flow-in-' + index} x2="0" y2="1">
                      <stop offset="0" style:stop-color={trace.color} stop-opacity="0" />
                      <stop offset="1" style:stop-color={trace.color} />
                    </linearGradient>
                  {/each}
                </defs>
                {#if flow.metrics.length}
                  <line class="flow-baseline" x1={0} x2={context.width} y1={layout.panel} y2={layout.panel} />
                {/if}
                {#each flow.metrics as metric, index (metric.key)}
                  {@const last = [...flow.totals].reverse().find((row) => finite(read(row, metric.key)))}
                  <text
                    class="flow-end"
                    x={context.width + 8}
                    y={metric.axis === 'secondary' ? layout.panel - (Number(read(last ?? {}, metric.key)) / layout.scales[index]) * flowPanel : layout.panel - 6}
                    fill="var(--ds-foreground-muted)"
                    dominant-baseline="middle"
                  >
                    {finite(read(last ?? {}, metric.key)) ? format(Number(read(last ?? {}, metric.key))) + ' ' : ''}{metric.label}
                  </text>
                  {@const scale = (value: unknown) => layout.panel - (finite(value) ? value / layout.scales[index] : 0) * flowPanel}
                  {#if metric.axis === 'secondary'}
                    <path
                      class="secondary"
                      stroke={metric.color}
                      d={line<number>()
                        .defined((column) => finite(read(flow.totals[column], metric.key)))
                        .x((column) => layout.x(column) + flowNode / 2)
                        .y((column) => scale(read(flow.totals[column], metric.key)))(flow.periods.map((_, column) => column))}
                    />
                    {#each flow.totals as row, column (column)}
                      {#if finite(read(row, metric.key))}
                        <circle class="flow-dot" cx={layout.x(column) + flowNode / 2} cy={scale(read(row, metric.key))} r="2" fill={metric.color} />
                      {/if}
                    {/each}
                  {:else}
                    {#each flow.totals as row, column (column)}
                      <rect
                        class="flow-total"
                        x={layout.x(column) + 2}
                        y={scale(read(row, metric.key))}
                        width={flowNode - 4}
                        height={layout.panel - scale(read(row, metric.key))}
                        rx="1.5"
                        fill={metric.color}
                      />
                    {/each}
                  {/if}
                {/each}
                <g class={['flow-entities', flowActive !== undefined && 'dimmed']}>
                  {#each layout.blocks as block (block.column + ':' + block.key)}
                    <rect
                      class="flow-node"
                      x={layout.x(block.column)}
                      y={block.y0 + 0.5}
                      width={flowNode}
                      height={Math.max(1, block.y1 - block.y0 - 1)}
                      rx="1.5"
                      fill={traceByKey.get(block.key)?.color}
                    />
                  {/each}
                  {#each flow.entities as entity, id (id)}
                    {#each entity.keys as key, column (column)}
                      {@const next = entity.keys[column + 1]}
                      {@const center = layout.y[id][column] + layout.unit / 2}
                      {@const target = layout.y[id][column + 1] + layout.unit / 2}
                      <!-- An entity that keeps its category gets a thread only where it moves, so the changes stay readable. -->
                      {#if key !== undefined && next !== undefined && (key !== next || Math.abs(target - center) > 32)}
                        <path
                          class={['flow-thread', key === next && 'kept']}
                          d={thread(layout.x(column) + flowNode, center, layout.x(column + 1), target)}
                          stroke={key === next
                            ? traceByKey.get(key)?.color
                            : 'url(#' + clipId + '-flow-' + traces.findIndex((trace) => trace.key === key) + '-' + traces.findIndex((trace) => trace.key === next) + ')'}
                        />
                      {/if}
                      {#if key !== undefined && column > 0 && entity.keys[column - 1] === undefined}
                        <path
                          class="flow-thread"
                          d={thread(layout.x(column) - layout.step / 2, layout.top, layout.x(column), center)}
                          stroke={'url(#' + clipId + '-flow-in-' + traces.findIndex((trace) => trace.key === key) + ')'}
                        />
                      {/if}
                    {/each}
                  {/each}
                </g>
                <line class="flow-baseline" x1={0} x2={context.width} y1={layout.baseline + flowGap / 2} y2={layout.baseline + flowGap / 2} />
                {#if flowActive !== undefined}
                  <path class="flow-route" d={route(layout, flowActive)} />
                  {#each flow.entities[flowActive].keys as key, column (column)}
                    {#if key !== undefined}
                      <rect class="flow-mark" x={layout.x(column)} y={layout.y[flowActive][column] + layout.unit / 2 - 1.5} width={flowNode} height={3} fill={traceByKey.get(key)?.color} />
                    {/if}
                  {/each}
                {/if}
                {#if flowColumn !== undefined}
                  {@const x = layout.x(flowColumn) + flowNode / 2}
                  {@const before = x > context.width / 2}
                  <line class="flow-crosshair" x1={x} x2={x} y1={0} y2={context.height} />
                  {@const totals = flow.metrics.flatMap(({ key, label }) => {
                    const value = read(flow.totals[flowColumn!], key);
                    return finite(value) ? [format(value) + ' ' + label] : [];
                  })}
                  {#if totals.length}
                    <!-- In the gap under the panel, where neither its line nor its bars can cross the text. -->
                    <text class="flow-count" x={before ? x - 8 : x + 8} text-anchor={before ? 'end' : 'start'} y={layout.panel + 12} dominant-baseline="middle">
                      {totals.join(' · ')}
                    </text>
                  {/if}
                  {#each layout.blocks.filter((block) => block.column === flowColumn) as block (block.key)}
                    <text
                      class="flow-count"
                      x={before ? x - flowNode / 2 - 4 : x + flowNode / 2 + 4}
                      text-anchor={before ? 'end' : 'start'}
                      y={(block.y0 + block.y1) / 2}
                      dominant-baseline="middle"
                      fill={traceByKey.get(block.key)?.color}
                    >
                      {block.count}
                    </text>
                  {/each}
                {/if}
                {#each flow.periods as period, column (column)}
                  <text class={['flow-period', column === flowColumn && 'active']} x={layout.x(column) + flowNode / 2} y={context.height + 18} text-anchor="middle">{period}</text>
                {/each}
                {#each endLabels(layout) as block (block.key)}
                  <text class="flow-end" x={context.width + 8} y={block.y} dominant-baseline="middle" fill={traceByKey.get(block.key)?.color}>
                    {traceByKey.get(block.key)?.label}
                  </text>
                {/each}
                <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
                <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                <!-- The application role hands the arrow keys to the chart's own entity navigation. -->
                <rect
                  class="flow-hit"
                  role="application"
                  tabindex="0"
                  aria-label="Arrow keys move between periods and entities, Enter pins one, Escape unpins it."
                  width={Math.max(0, context.width)}
                  height={Math.max(0, context.height)}
                  onkeydown={flowKey}
                  onfocus={() => {
                    flowFocused = true;
                    const column =
                      flowColumn ??
                      (flowPinned === undefined
                        ? 0
                        : Math.max(
                            0,
                            flow.entities[flowPinned].keys.findIndex((key) => key !== undefined)
                          ));
                    [flowColumn, flowHover] = [column, flowHover ?? flowPinned ?? flow.columns[column]?.[0]];
                  }}
                  onblur={() => {
                    flowFocused = false;
                    [flowColumn, flowHover] = [undefined, undefined];
                  }}
                  onpointermove={(event) => {
                    const { column, id } = flowPoint(event, layout);
                    [flowColumn, flowHover] = [column, id];
                  }}
                  onpointerleave={() => ([flowColumn, flowHover] = [undefined, undefined])}
                  onclick={(event) => {
                    const { column, id } = flowPoint(event, layout);
                    flowPin(id, column);
                  }}
                />
              </Layer>
              {#if flowHover !== undefined && flowColumn !== undefined}
                {@const key = flow.entities[flowHover].keys[flowColumn]}
                {@const left = layout.x(flowColumn) > context.width / 2}
                <!-- Anchored to the hovered node instead of the pointer, so it holds still while the pointer scans dense threads. -->
                <div
                  class="metric-tooltip flow-tooltip"
                  style:left={layout.x(flowColumn) + (left ? -flowCounts : flowNode + flowCounts) + 'px'}
                  style:top={8 + layout.y[flowHover][flowColumn] + layout.unit / 2 + 'px'}
                  style:translate={(left ? '-100%' : '0') + ' -50%'}
                >
                  <span class="axis-label">{flowName(flowHover)}</span>
                  <div class="metric-tooltip-value">
                    <span class="dot" style:background={key && traceByKey.get(key)?.color} aria-hidden="true"></span>
                    <span>{key && traceByKey.get(key)?.label} · {flow.periods[flowColumn]}</span>
                  </div>
                </div>
              {/if}
            {/snippet}
          </Chart>
          <span class="sr-only" aria-live="polite">
            {flowFocused && flowHover !== undefined && flowColumn !== undefined
              ? flowName(flowHover) +
                ', ' +
                (traceByKey.get(flow.entities[flowHover].keys[flowColumn] ?? '')?.label ?? 'not present') +
                ', ' +
                flow.periods[flowColumn] +
                (flowHover === flowPinned ? ', pinned' : '')
              : ''}
          </span>
          {#if flowPinned !== undefined}
            {@const entity = flow.entities[flowPinned]}
            <aside class="flow-card">
              <button type="button" class="flow-close" aria-label="Close" onclick={() => (selected = undefined)}>×</button>
              <strong>{flowName(flowPinned)}</strong>
              <ul>
                {#each entity.keys as key, column (column)}
                  {#if key !== undefined && key !== entity.keys[column - 1]}
                    <li>
                      <span class="dot" style:background={traceByKey.get(key)?.color}></span>
                      {flow.periods[column]}: {traceByKey.get(key)?.label}
                    </li>
                  {/if}
                {/each}
              </ul>
              <div class="flow-history">
                {#each flow.periods as period, column (column)}
                  {@const key = entity.keys[column]}
                  <span title={period + (key ? ': ' + traceByKey.get(key)?.label : '')} style:background={key ? traceByKey.get(key)?.color : 'var(--ds-border)'}></span>
                {/each}
              </div>
            </aside>
          {/if}
        {:else if kind === 'pie'}
          <PieChart data={points} value={(point: Point) => point.value / divisor} label="category" c="color" innerRadius={solid ? 0 : 0.66} range={angles} padding={6} padAngle={0.02} {tooltip} />
          {#if !solid}
            <span class="plot-total">
              {format(points.reduce((sum, point) => sum + point.value, 0))}
              <small>Total</small>
            </span>
          {/if}
        {:else if kind === 'arc'}
          <ArcChart
            data={points}
            label="category"
            series={arcSeries}
            value={(point: Point) => ratio(point.value) * (max - min)}
            maxValue={max - min}
            range={angles}
            cornerRadius={6}
            padding={8}
            {tooltip}
          />
          {#if first && points.length === 1}<span class="plot-total">{format(first.value)}</span>{/if}
        {:else if kind === 'radar'}
          <LineChart
            {...axes}
            radial
            series={shown.map((trace) => ({ ...trace, props: { fill: trace.color, fillOpacity: 0.12 } }))}
            grid={radarGrid === 'none'
              ? false
              : {
                  x: true,
                  y: { style: radarFill ? 'fill: var(--ds-foreground); fill-opacity: 0.03' : 'fill: none' },
                  radialY: radarGrid === 'polygon' ? 'linear' : 'circle',
                  stroke: 'var(--ds-border)'
                }}
            padding={{ top: 28, right: 40, bottom: 28, left: 40 }}
            yRange={({ width, height }) => [0, Math.min(width, height) / 2]}
            yPadding={yDomain ? undefined : [0, 8]}
            highlight={{ points: { ...hoverPoints, r: 5 } }}
            props={{
              xAxis: { tickLength: 12, tickMarks: false, tickLabelProps },
              yAxis: { tickLength: 0, format: () => '' },
              spline: { curve: curveLinearClosed, strokeWidth: 2 },
              tooltip: { context: { mode: 'voronoi' } }
            }}
          />
        {:else if barChart || kind === 'waterfall'}
          {@const barProps = {
            ...axes,
            highlight: { area: { fill: 'var(--ds-foreground)', fillOpacity: 0.04 }, motion: 'none' as const },
            props: {
              ...axisProps,
              bars: { strokeWidth: 0, radius: 3 }
            }
          }}
          {#if barChart}
            <BarChart
              {...barProps}
              x={horizontal ? y : 'x'}
              y={horizontal ? 'x' : y}
              xDomain={horizontal ? valueDomain : undefined}
              xNice={horizontal && valueDomain ? false : undefined}
              yDomain={horizontal ? undefined : valueDomain}
              orientation={horizontal ? 'horizontal' : 'vertical'}
              grid={!compact && { x: horizontal, y: !horizontal, stroke: 'var(--ds-border)' }}
              padding={horizontal ? { top: 8, right: 12, bottom: axisBottom, left: 64 } : axes.padding}
              props={horizontal ? { ...barProps.props, xAxis: barProps.props.yAxis, yAxis: barProps.props.xAxis } : barProps.props}
              series={plotted}
              seriesLayout={layout}
              marks={signed ? signedBars : compact ? sparkBars : undefined}
              bandPadding={0.28}
              groupPadding={0.07}
            />
          {:else}
            <BarChart {...barProps}>
              {#snippet marks({ context })}
                {#each points as point, index (point.key)}
                  {@const next = points[index + 1]}
                  {#if next}
                    <line
                      x1={context.xScale(point.x) + (context.xScale.bandwidth?.() ?? 0)}
                      x2={context.xScale(next.x)}
                      y1={context.yScale(point.end)}
                      y2={context.yScale(point.end)}
                      class="outline"
                    />
                  {/if}
                  <Bar data={point} fill={signColor(point.value)} radius={3} rounded="all" />
                {/each}
              {/snippet}
            </BarChart>
          {/if}
        {:else if kind === 'scatter'}
          <ScatterChart
            {...axes}
            data={scatterSeries.flatMap(({ data }) => data)}
            y={(point: Point) => point.value / divisor}
            series={scatterSeries}
            xPadding={radiusField ? [radii[1], radii[1]] : [8, 8]}
            yPadding={yDomain ? undefined : [radii[1], radii[1]]}
            r={radiusField ? 'radius' : undefined}
            rRange={radiusField ? radii : undefined}
            highlight={{ lines: hoverRule, points: scatterHoverPoints, r: !!radiusField, axis: 'both' }}
            transform={zoom && !compact
              ? { mode: 'domain', scaleExtent: [1, 20], scrollActivationKey: 'control', domainExtent: { x: { min: 'data', max: 'data' }, y: { min: 'data', max: 'data' } } }
              : undefined}
            props={{
              ...axisProps,
              points: { r: 3.5, fillOpacity: radiusField ? 0.65 : 1 }
            }}
          />
        {:else}
          <Renderer
            {...axes}
            series={valueFill
              ? shown.map((trace) => ({ ...trace, color: valueFill, props: kind === 'area' ? { fill: 'url(#' + clipId + '-value-fill)', fillOpacity: 1 } : {} }))
              : kind === 'area'
                ? shown.map((trace) => ({ ...trace, props: { fill: 'url(#' + clipId + '-fill-' + names.indexOf(trace) + ')', fillOpacity: 1 } }))
                : shown}
            axis={slideWindow && !compact ? windowAxes : axes.axis}
            xPadding={timelineXPadding}
            xScale={timeScale ?? categoryScale}
            seriesLayout={layout === 'group' ? 'overlap' : layout}
            yPadding={timelineYPadding}
            belowMarks={plotClip || kind === 'area' || valueFill || axes.belowMarks ? underlay : undefined}
            brush={brush && continuous && !compact}
            highlight={{ lines: hoverRule, points: { ...hoverPoints, r: 5 } }}
            props={{
              ...axisProps,
              xAxis: { ...axisProps.xAxis, ticks: axisTicks },
              area: { curve: timeCurve, 'clip-path': plotClip },
              line: { strokeWidth: 2 },
              spline: { curve: timeCurve, 'clip-path': plotClip, strokeWidth: 2 },
              // On a category axis the nearest-point search measures from each band's start, half a step
              // before the drawn point. A band per category, centred on its point, snaps to the point under the pointer.
              ...(xKind === 'category' && { tooltip: { context: { mode: 'band' as const } } })
            }}
          />
        {/if}
      </div>
      {#if legend.length && !compact && kind !== 'flow'}
        <ul class="legend">
          {#each legend as item (item.key)}
            <li>
              {#if toggleable}
                <button type="button" aria-pressed={!hidden.has(item.key)} onclick={() => toggle(item.key)}>
                  <span class="dot" style:background={item.color} aria-hidden="true"></span>
                  {item.label}
                </button>
              {:else}
                <span class="dot" style:background={item.color} aria-hidden="true"></span>
                {item.label}
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    {/if}
  </div>
</div>

<style>
  .aesir-chart {
    display: block;
    min-width: 0;
  }
  [data-chart-type='sparkline'] .chart {
    height: var(--aesir-chart-height, 5rem);
  }
  .chart {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: var(--aesir-chart-height, 13rem);
    color: var(--ds-foreground);
  }
  .header {
    margin-bottom: var(--ds-spacing-5);
  }
  .header p {
    margin: 0;
  }
  .title {
    font-size: var(--ds-font-size-base);
    font-weight: var(--ds-font-weight-medium);
  }
  .description {
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
  }
  .empty-text {
    display: grid;
    flex: 1;
    place-items: center;
    margin: 0;
    border: 1px dashed var(--ds-border);
    border-radius: var(--ds-radius-lg);
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-sm);
  }
  .empty-text[data-state='error'] {
    padding: var(--ds-spacing-4);
    color: var(--ds-foreground-red);
    text-align: center;
  }
  .plot-state {
    display: flex;
    flex: 1;
    align-items: flex-end;
    gap: var(--ds-spacing-2);
    min-height: 0;
  }
  .plot-state :global(.aesir-skeleton) {
    flex: 1 1 0;
    height: 100%;
  }
  .plot-state[data-orientation='horizontal'] {
    flex-direction: column;
    align-items: stretch;
  }
  .plot-state[data-orientation='horizontal'] :global(.aesir-skeleton) {
    height: auto;
  }
  .plot-state[data-shape='round'] {
    justify-content: center;
    align-items: center;
  }
  .plot-state[data-shape='round'] :global(.aesir-skeleton) {
    flex: none;
    width: auto;
    aspect-ratio: 1;
  }
  .empty-window {
    position: absolute;
    inset: 0 0 30px;
    display: grid;
    place-items: center;
    margin: 0;
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-sm);
    pointer-events: none;
  }
  .plot {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  /* Series fills reach every mark of the series; the open top curve must stay unfilled. */
  .aesir-chart :global(.lc-area-line) {
    fill: none;
  }
  .aesir-chart[data-chart-type='radar'] :global(.lc-tooltip-voronoi-path) {
    fill: transparent;
    stroke: none;
  }
  .axis-label,
  .metric-tooltip time,
  .legend {
    margin: 0;
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-spacing-1) var(--ds-spacing-3);
    padding: var(--ds-spacing-2) 0 0;
    list-style: none;
  }
  .legend li,
  .legend button {
    display: flex;
    align-items: center;
    gap: var(--ds-spacing-1);
  }
  .legend button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .legend button[aria-pressed='false'] {
    opacity: 0.45;
  }
  .flow-hit:focus-visible {
    outline: 2px solid var(--ds-accent);
    outline-offset: 2px;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .legend button:focus-visible {
    outline: 2px solid var(--ds-accent);
    outline-offset: 2px;
    border-radius: var(--ds-radius-sm);
  }
  .annotation {
    pointer-events: none;
  }
  .annotation-label {
    font-size: 11px;
    paint-order: stroke;
    stroke: var(--ds-background);
    stroke-width: 3px;
    stroke-linejoin: round;
  }
  .aesir-chart :global(.value-label) {
    font-size: 11px;
  }
  .metric-tooltip {
    display: grid;
    gap: var(--ds-spacing-2);
    /* Natural width, so a tooltip near the right edge of a narrow chart doesn't shrink and wrap. */
    width: max-content;
    min-width: 10rem;
    max-width: 24rem;
    padding: var(--ds-spacing-2) var(--ds-spacing-3);
    background: var(--ds-background-secondary);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-lg);
    color: var(--ds-foreground);
    font-size: var(--ds-font-size-sm);
  }
  .metric-tooltip-value {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--ds-spacing-2);
  }
  .dot {
    width: var(--ds-spacing-2);
    height: var(--ds-spacing-2);
    border-radius: 50%;
  }
  .flow-node {
    opacity: 0.9;
  }
  .flow-thread {
    fill: none;
    stroke-width: 0.75;
    opacity: 0.45;
  }
  .flow-thread.kept {
    opacity: 0.15;
  }
  .flow-total {
    opacity: 0.3;
  }
  .aesir-chart[data-chart-type='flow'] .secondary {
    stroke-width: 1.5;
  }
  .dimmed {
    opacity: 0.4;
  }
  .flow-baseline,
  .flow-crosshair {
    stroke: var(--ds-border);
  }
  .flow-crosshair {
    stroke: var(--ds-foreground-muted);
    stroke-dasharray: 2 3;
    pointer-events: none;
  }
  .flow-route {
    fill: none;
    stroke: var(--ds-foreground);
    stroke-dasharray: 1 3;
    stroke-width: 1.5;
    pointer-events: none;
  }
  .flow-hit {
    fill: transparent;
    cursor: pointer;
  }
  .flow-period,
  .flow-count,
  .flow-end {
    font-size: 11px;
    pointer-events: none;
  }
  .flow-period {
    fill: var(--ds-foreground-muted);
  }
  .flow-period.active {
    fill: var(--ds-foreground);
    font-weight: var(--ds-font-weight-medium);
  }
  .flow-count {
    fill: var(--ds-foreground);
    paint-order: stroke;
    stroke: var(--ds-background);
    stroke-width: 3;
  }
  .flow-tooltip {
    position: absolute;
    pointer-events: none;
    white-space: nowrap;
  }
  .flow-card {
    position: absolute;
    top: 0;
    right: 0;
    display: grid;
    gap: var(--ds-spacing-2);
    max-width: 18rem;
    padding: var(--ds-spacing-3);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-md);
    background: var(--ds-background);
    font-size: var(--ds-font-size-xs);
  }
  .flow-card strong {
    padding-right: var(--ds-spacing-4);
    overflow-wrap: anywhere;
  }
  .flow-card ul {
    display: grid;
    gap: var(--ds-spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .flow-card li {
    display: flex;
    align-items: center;
    gap: var(--ds-spacing-2);
  }
  .flow-close {
    position: absolute;
    top: var(--ds-spacing-1);
    right: var(--ds-spacing-2);
    border: 0;
    background: none;
    color: var(--ds-foreground-muted);
    cursor: pointer;
  }
  .flow-history {
    display: flex;
    gap: 2px;
  }
  .flow-history span {
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
  .secondary {
    fill: none;
    stroke-width: 2;
  }
  .outline {
    fill: none;
    stroke: var(--ds-border);
  }
  .plot-total {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    text-align: center;
    font-size: var(--ds-font-size-xl);
    font-weight: var(--ds-font-weight-medium);
  }
  .plot-total small {
    display: block;
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
  }
</style>
