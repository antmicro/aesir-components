<script lang="ts" module>
  import { curveLinearClosed, curveMonotoneX, curveStep, line } from 'd3-shape';

  /** Default series colors, from the `--ds-chart-1` to `--ds-chart-8` tokens. Spread them into `colors` to add more. */
  export const chartColors: readonly string[] = Array.from({ length: 8 }, (_, index) => 'var(--ds-chart-' + (index + 1) + ')');
</script>

<script lang="ts">
  import { scaleTime, scaleUtc } from 'd3-scale';
  import { SvelteSet } from 'svelte/reactivity';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion, Tween } from 'svelte/motion';
  import { ArcChart, AreaChart, Axis, Bar, BarChart, Chart, ChartClipPath, Labels, Layer, LineChart, PieChart, Points, RectClipPath, ScatterChart, Tooltip } from 'layerchart/svg';
  import { autoScale } from 'layerchart';
  import { AesirSkeleton } from '../aesir-skeleton/index.js';
  import { curveStepBands, span, textWidth, type FlowData, type FlowEntity, type Scale } from './chart-geometry.js';
  import FlowChart from './flow-chart.svelte';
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
  const samples = $derived(Array.isArray(data) ? data : []);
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
      for (const sample of samples) {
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
  const traceByKey = $derived(new Map(traces.map((trace, index) => [trace.key, { ...trace, index }])));
  const pair = (value: unknown, valid: (low: number, high: number) => boolean, fallback: [number, number]): [number, number] =>
    Array.isArray(value) && value.length === 2 && value.every(finite) && valid(value[0], value[1]) ? [value[0], value[1]] : fallback;
  const angles = $derived(pair(arcRange, (startAngle, endAngle) => startAngle !== endAngle && Math.abs(endAngle - startAngle) <= 360, [0, 360]));
  const radii = $derived(pair(radiusRange, (low, high) => low >= 0 && high > low, [3, 14]));

  const points = $derived.by(() => {
    const result: Point[] = [];
    if (kind === 'flow') return result;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- Scratch collection inside a derived computation.
    const merged = new Map<string | number, Point>();
    let axis: string | undefined;
    for (const sample of samples) {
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

  const entityAccessor = $derived(accessorOr(entityKey, 'id'));
  // Flow rows give an entity's category in a period; rows without an entity hold period totals for the series drawn above the flow.
  const flow = $derived.by((): FlowData => {
    const periods: string[] = [];
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- Scratch collections inside a derived computation.
    const byId = new Map<unknown, Omit<FlowEntity, 'name'>>();
    const rows: ChartSample[] = [];
    if (kind !== 'flow') return { periods, entities: [], columns: [], totals: rows, metrics: [] };
    for (const sample of samples) {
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
    const heading = accessorOr(tooltipLabel);
    const entities = [...byId.values()].map((entity) => ({ ...entity, name: entity.samples.map((sample) => sample && read(sample, heading)).find(word) ?? String(entity.id) }));
    const totals = periods.map((_, column) => rows[column] ?? {});
    const order = (key: string | undefined) => traceByKey.get(key as string)?.index ?? -1;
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
  const selectable = $derived(onselect ? { onclick: (_: MouseEvent, { data: point }: { data: Point }) => select(point) } : true);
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
  function placeMarks(context: { xScale: Scale; yScale: Scale; width: number; height: number }): Mark[] {
    const [valueAxisScale, categoryAxisScale] = horizontal ? [context.xScale, context.yScale] : [context.yScale, context.xScale];
    return marks.flatMap(({ at, ...mark }) => {
      const value = span(valueAxisScale, at.y, horizontal ? [0, context.width] : [0, context.height], { divisor });
      const category = span(categoryAxisScale, at.x, horizontal ? [0, context.height] : [0, context.width], { time: xKind === 'time' });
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
      const atStart = x[0] === x[1] || (band && (x[0] > 0 || x[1] < context.width));
      const origin = { x: atStart ? x[0] + 4 : x[1] - 4, y: band || x[0] === x[1] ? y[0] + 12 : y[0] - 4 };
      const width = textWidth(label);
      const box = { left: atStart ? origin.x : origin.x - width, right: atStart ? origin.x + width : origin.x, top: origin.y - 10, bottom: origin.y + 3 };
      if (kept.some((other) => box.left < other.right + 4 && box.right > other.left - 4 && box.top < other.bottom && box.bottom > other.top)) return [];
      kept.push(box);
      return [{ key, label, color, ...origin, anchor: atStart ? 'start' : 'end' }];
    });
  }
  const markedLabels = $derived(marks.flatMap(({ label }) => (label ? [label] : [])));

  const axisPadding = $derived({ top: 8, right: slideWindow ? windowAxisGutter : categoryScale ? 16 : secondary.length ? 38 : 0, bottom: axisBottom, left: unit === '%' ? 45 : 38 });
  const axes = $derived({
    data: points,
    x: 'x',
    y,
    xDomain,
    yDomain: valueDomain,
    ...(valueDomain && { yNice: false }),
    padding: compact ? 8 : axisPadding,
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

  const skeletonShape = $derived(timeline ? 'line' : barChart || kind === 'waterfall' ? 'bars' : kind === 'pie' || kind === 'arc' || kind === 'radar' ? 'round' : 'block');
  const skeletonBars = [55, 80, 40, 95, 65, 75, 50];
  const placeholderLine = 'M0 49 C16 42 23 62 39 61 S57 46 69 51 S86 62 100 48 S119 29 131 42 S149 64 161 55 S178 38 187 42 S194 50 200 47';
  const failure = $derived(word(error) ? error : undefined);

  function windowTicks(width: number) {
    const duration = end - start;
    const step = duration > 86_400_000 ? 86_400_000 : 60_000;
    const interval = Math.max(1, Math.ceil(duration / step / Math.max(1, width / 40))) * step;
    // Keep the cadence fixed as the window moves, so existing tick labels keep their positions in time.
    const dates: Date[] = [];
    const firstTick = Math.ceil(start / interval) * interval;
    for (let time = firstTick; time <= end; time += interval) dates.push(new Date(time));
    if (!dates.length) dates.push(new Date(start));
    return dailyLabels ? distinctDays(dates) : dates;
  }
</script>

{#snippet placeholderTrace(shimmer = false)}
  {@const fillId = clipId + '-placeholder'}
  <svg class="placeholder-trace" aria-hidden="true" viewBox="0 0 200 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id={fillId} x2="0" y2="1">
        <stop offset="0%" stop-color="var(--ds-foreground)" stop-opacity="0.045" />
        <stop offset="100%" stop-color="var(--ds-foreground)" stop-opacity="0" />
      </linearGradient>
      {#if shimmer}
        <mask id={fillId + '-mask'} style:mask-type="alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="100">
          <use href={'#' + fillId + '-shape'} />
        </mask>
        <linearGradient id={fillId + '-highlight'}>
          <stop offset="30%" stop-color="currentColor" stop-opacity="0" />
          <stop offset="50%" stop-color="currentColor" stop-opacity="0.7" />
          <stop offset="70%" stop-color="currentColor" stop-opacity="0" />
        </linearGradient>
      {/if}
    </defs>
    <g id={shimmer ? fillId + '-shape' : undefined}>
      <path d={placeholderLine + ' V100 H0 Z'} fill={'url(#' + fillId + ')'} />
      <path d={placeholderLine} fill="none" stroke="var(--ds-foreground)" stroke-opacity="0.12" vector-effect="non-scaling-stroke" />
    </g>
    {#if shimmer}
      <g mask={'url(#' + fillId + '-mask)'}>
        <rect class="placeholder-sweep" width="200" height="100" fill={'url(#' + fillId + '-highlight)'} />
      </g>
    {/if}
  </svg>
{/snippet}

{#snippet plotMessage(message: string)}
  {#if timeline}{@render placeholderTrace()}{/if}
  <span class="plot-message">{message}</span>
{/snippet}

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
    {@const secondaryScale = (autoScale(secondaryDomain) as SecondaryScale).domain(secondaryDomain).range([context.height, 0]).nice()}
    {@const center = (point: Point) => context.xScale(point.x) + (context.xScale.bandwidth?.() ?? 0) / 2}
    <Axis placement="right" scale={secondaryScale} {...valueAxis} format={formatTick} />
    {#each secondary as trace (trace.key)}
      {@const defined = points.filter((point) => finite(trace.value(point)))}
      <path
        class="secondary"
        d={line<Point>()
          .x(center)
          .y((point) => secondaryScale(trace.value(point)!))(defined)}
        stroke={trace.color}
      />
      {#each defined as point (point.key)}
        <circle cx={center(point)} cy={secondaryScale(trace.value(point)!)} r="3" fill={trace.color} />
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
        {#if skeletonShape === 'line'}
          {@render placeholderTrace(true)}
        {:else if skeletonShape === 'bars'}
          {#each skeletonBars as size, index (index)}
            <AesirSkeleton radius="sm" animated={false} style={'--chart-skeleton-offset:' + -index / skeletonBars.length} {...horizontal ? { width: size + '%' } : { height: size + '%' }} />
          {/each}
        {:else}
          <AesirSkeleton animated={false} radius={skeletonShape === 'round' ? 'full' : 'lg'} />
        {/if}
      </div>
    {:else if failure || (kind === 'flow' ? !flow.entities.length : !first && !emptyWindow)}
      <div class="plot-empty" data-state={failure ? 'error' : undefined} role="img" aria-label={label + '. ' + (failure ?? 'No data.')}>
        {@render plotMessage(failure ?? 'No data')}
      </div>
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
          <div class="plot-empty empty-window" style:inset={`${axisPadding.top}px ${axisPadding.right}px ${axisPadding.bottom}px ${axisPadding.left}px`}>
            {@render plotMessage('No data')}
          </div>
        {:else if kind === 'flow'}
          <FlowChart {flow} {traces} series={declared} {format} bind:selected {onselect} />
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
            data={scatterSeries.flatMap((trace) => trace.data)}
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
  .plot-state,
  .plot-empty {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .plot-state {
    display: flex;
    align-items: flex-end;
    gap: var(--ds-spacing-2);
    container-type: inline-size;
  }
  .plot-state :global(.aesir-skeleton) {
    position: relative;
    flex: 1 1 0;
    height: 100%;
    background: color-mix(in srgb, var(--ds-foreground) 8%, transparent);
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
  .placeholder-sweep {
    display: none;
    transform-box: fill-box;
  }
  @media (prefers-reduced-motion: no-preference) {
    .placeholder-sweep,
    .plot-state :global(.aesir-skeleton)::after {
      animation: placeholder-sweep 1.8s var(--ds-motion-easing-linear) infinite;
    }
    .placeholder-sweep {
      display: block;
    }
    .plot-state :global(.aesir-skeleton)::after {
      position: absolute;
      inset-block: 0;
      left: 0;
      width: 100cqw;
      background: linear-gradient(90deg, transparent 30%, color-mix(in srgb, var(--ds-foreground) 7%, transparent) 50%, transparent 70%);
      content: '';
    }
    .plot-state[data-shape='bars']:not([data-orientation='horizontal']) :global(.aesir-skeleton)::after {
      /* Align the highlight across the gaps between bars. */
      left: calc(var(--chart-skeleton-offset) * (100cqw + var(--ds-spacing-2)));
    }
  }
  @keyframes placeholder-sweep {
    from {
      transform: translateX(-70%);
    }
    to {
      transform: translateX(70%);
    }
  }
  .placeholder-trace {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .plot-empty {
    display: grid;
    place-items: center;
  }
  .empty-window {
    position: absolute;
    pointer-events: none;
  }
  .plot-message {
    position: relative;
    padding: var(--ds-spacing-0-5) var(--ds-spacing-2);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-full);
    background: var(--ds-background);
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
    line-height: var(--ds-font-line-height-xs);
    overflow-wrap: anywhere;
    text-align: center;
  }
  .plot-empty[data-state='error'] .plot-message {
    border-color: var(--ds-border-red);
    color: var(--ds-foreground-red);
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
  .aesir-chart :global(.axis-label),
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
  .aesir-chart :global(.metric-tooltip) {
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
  .aesir-chart :global(.metric-tooltip-value) {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--ds-spacing-2);
  }
  .aesir-chart :global(.dot) {
    width: var(--ds-spacing-2);
    height: var(--ds-spacing-2);
    border-radius: 50%;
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
