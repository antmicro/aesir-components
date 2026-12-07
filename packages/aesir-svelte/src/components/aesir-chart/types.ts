import type { HTMLAttributes } from 'svelte/elements';

export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'arc' | 'radar' | 'scatter' | 'sparkline' | 'waterfall' | 'flow';

export type ChartSample = {
  timestamp?: number;
  label?: string;
  series?: string;
  x?: number;
  y?: number | null;
  value?: number | null;
  [key: string]: number | string | Date | null | undefined;
};

/** A field name of each sample, or a function that reads the value from a sample. */
export type ChartAccessor<T = unknown> = string | ((sample: ChartSample) => T);

/** `axis: 'secondary'` draws the series of a vertical Bar chart as a line on its own value axis on the right. `below` stacks a Flow category under the baseline. */
export type ChartSeries = { key: string; label: string; color?: string; axis?: 'secondary'; below?: boolean };

type ChartPosition = number | string | Date;

/**
 * A reference mark on the plot. `y` is a position on the value axis, `x` a position on the category or time axis.
 * One value draws a line and a `[from, to]` pair shades a band. Leave out an axis to span the whole plot along it.
 */
export type ChartAnnotation = {
  x?: ChartPosition | readonly [ChartPosition, ChartPosition];
  y?: number | readonly [number, number];
  label?: string;
  color?: string;
  /** `hatch` fills a band with diagonal lines, for example a span with no data. */
  pattern?: 'hatch';
};

/** A clicked mark: its x value or Flow period, its Flow category, and the samples behind it. */
export type ChartSelection = { x: number | string | Date; series?: string; samples: readonly ChartSample[] };

/** A color the line takes on at `value`. Between two stops the color blends from one to the other. */
export type ChartValueColor = { value: number; color: string };

export type ChartProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onselect'> & {
  type?: ChartType;
  data?: readonly ChartSample[];
  series?: readonly ChartSeries[];
  x?: ChartAccessor<number | string | Date | undefined>;
  y?: ChartAccessor<number | null | undefined>;
  seriesKey?: ChartAccessor<number | string | undefined>;
  /** Field that identifies each entity of a Flow chart across periods. */
  entityKey?: ChartAccessor<number | string | undefined>;
  title?: string;
  description?: string;
  label?: string;
  axisLabel?: string;
  unit?: string;
  from?: number;
  to?: number;
  animateWindow?: boolean;
  curve?: 'linear' | 'monotone' | 'step';
  dots?: boolean;
  /** Draws a Sparkline as bars on a category axis instead of a line. */
  bars?: boolean;
  labels?: boolean;
  brush?: boolean;
  zoom?: boolean;
  solid?: boolean;
  radarGrid?: 'polygon' | 'circle' | 'none';
  radarFill?: boolean;
  arcRange?: readonly [number, number];
  orientation?: 'vertical' | 'horizontal';
  seriesLayout?: 'group' | 'stack' | 'stackExpand';
  radiusKey?: string;
  radiusRange?: readonly [number, number];
  yMin?: number;
  yMax?: number;
  scale?: number;
  formatValue?: (value: number) => string;
  colors?: readonly string[];
  /** Reference lines and bands, such as thresholds or events. Line, Area, Bar, Waterfall, Scatter and bar Sparkline only. */
  annotations?: readonly ChartAnnotation[];
  /**
   * Colors a single-series Line, Area or Sparkline by value, as a vertical gradient through the stops.
   * Values below the first stop take its color, and values above the last stop take the last color.
   */
  valueColors?: readonly ChartValueColor[];
  /** Reads the tooltip heading of each sample, in place of its x value. */
  tooltipLabel?: ChartAccessor<string | undefined>;
  /** Called with the clicked mark. */
  onselect?: (selection: ChartSelection) => void;
  /** Id of the pinned Flow entity. Bindable; clicking an entity, Enter, Escape and the card's close button update it. */
  selected?: string | number;
  /** IANA time zone, such as `UTC`, for times on the axis and in tooltips. Defaults to the browser's zone. */
  timeZone?: string;
  /** Shows a skeleton in place of the plot while data loads. */
  loading?: boolean;
  /** Shows this message in place of the plot, for example when data failed to load. */
  error?: string;
};
