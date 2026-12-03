import type { HTMLAttributes } from 'svelte/elements';

export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'arc' | 'radar' | 'scatter' | 'sparkline' | 'waterfall';

export type ChartSample = {
  timestamp?: number;
  label?: string;
  series?: string;
  x?: number;
  y?: number;
  value?: number;
  [key: string]: number | string | Date | undefined;
};

/** A field name of each sample, or a function that reads the value from a sample. */
export type ChartAccessor<T = unknown> = string | ((sample: ChartSample) => T);

export type ChartSeries = { key: string; label: string; color?: string };

export type ChartProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  type?: ChartType;
  data?: readonly ChartSample[];
  series?: readonly ChartSeries[];
  x?: ChartAccessor<number | string | Date | undefined>;
  y?: ChartAccessor<number | undefined>;
  seriesKey?: ChartAccessor<number | string | undefined>;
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
  /** Shows a skeleton in place of the plot while data loads. */
  loading?: boolean;
  /** Shows this message in place of the plot, for example when data failed to load. */
  error?: string;
};
