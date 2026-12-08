<script lang="ts">
  import { line } from 'd3-shape';
  import { Chart, Layer } from 'layerchart/svg';
  import { endLabels, finite, flowGap, flowLayout, flowNode, flowPanel, route, textWidth, thread, type FlowData, type FlowLayout } from './chart-geometry.js';
  import type { ChartSelection, ChartSeries } from './types.js';
  import { autoUpdateAnchoredPosition, showInTopLayer } from '../overlay/overlay.js';

  type FlowChartProps = {
    flow: FlowData;
    traces: { key: string; label: string; color: string }[];
    series: readonly ChartSeries[];
    format: (value: number) => string;
    selected?: string | number;
    onselect?: (selection: ChartSelection) => void;
  };

  let { flow, traces, series, format, selected = $bindable(), onselect }: FlowChartProps = $props();

  const gradientId = $props.id();
  const traceByKey = $derived(new Map(traces.map((trace, index) => [trace.key, { ...trace, index }])));
  // Clears the week's count labels beside the hovered node, so the tooltip never covers them.
  const flowCounts = 40;
  // Room for the longest category label at the right edge.
  const flowLabelWidth = $derived(12 + Math.max(0, ...traces.map(({ label }) => textWidth(label))));
  let flowColumn = $state<number>();
  let flowHover = $state<number>();
  let flowFocused = $state(false);
  let flowAnchor = $state<SVGRectElement>();
  let flowTooltipStyle = $state('');
  const placeFlowTooltip = (placement: 'left' | 'right') => (tooltip: HTMLElement) => {
    if (!flowAnchor) return;
    return autoUpdateAnchoredPosition(flowAnchor, tooltip, { placement, align: 'center', offset: 0 }, (next: { style: string }) => (flowTooltipStyle = next.style));
  };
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
</script>

<Chart data={flow.entities} padding={{ top: 8, right: flowLabelWidth, bottom: 30, left: 0 }}>
  {#snippet children({ context })}
    {@const layout = flowLayout(flow, series, context.width, context.height)}
    <Layer>
      <defs>
        {#each traces as source, from (source.key)}
          {#each traces as target, to (target.key)}
            <linearGradient id={gradientId + '-flow-' + from + '-' + to}>
              <stop offset="0" style:stop-color={source.color} />
              <stop offset="1" style:stop-color={target.color} />
            </linearGradient>
          {/each}
        {/each}
        {#each traces as trace, index (trace.key)}
          <linearGradient id={gradientId + '-flow-in-' + index} x2="0" y2="1">
            <stop offset="0" style:stop-color={trace.color} stop-opacity="0" />
            <stop offset="1" style:stop-color={trace.color} />
          </linearGradient>
        {/each}
      </defs>
      {#if flow.metrics.length}
        <line class="flow-baseline" x1={0} x2={context.width} y1={layout.panel} y2={layout.panel} />
      {/if}
      {#each flow.metrics as metric, index (metric.key)}
        {@const last = [...flow.totals].reverse().find((row) => finite(row[metric.key]))?.[metric.key]}
        <text
          class="flow-end"
          x={context.width + 8}
          y={metric.axis === 'secondary' ? layout.panel - (Number(last) / layout.scales[index]) * flowPanel : layout.panel - 6}
          fill="var(--ds-foreground-muted)"
          dominant-baseline="middle"
        >
          {finite(last) ? format(Number(last)) + ' ' : ''}{metric.label}
        </text>
        {@const scale = (value: unknown) => layout.panel - (finite(value) ? value / layout.scales[index] : 0) * flowPanel}
        {#if metric.axis === 'secondary'}
          <path
            class="secondary"
            stroke={metric.color}
            d={line<number>()
              .defined((column) => finite(flow.totals[column][metric.key]))
              .x((column) => layout.x(column) + flowNode / 2)
              .y((column) => scale(flow.totals[column][metric.key]))(flow.periods.map((_, column) => column))}
          />
          {#each flow.totals as row, column (column)}
            {#if finite(row[metric.key])}
              <circle class="flow-dot" cx={layout.x(column) + flowNode / 2} cy={scale(row[metric.key])} r="2" fill={metric.color} />
            {/if}
          {/each}
        {:else}
          {#each flow.totals as row, column (column)}
            <rect class="flow-total" x={layout.x(column) + 2} y={scale(row[metric.key])} width={flowNode - 4} height={layout.panel - scale(row[metric.key])} rx="1.5" fill={metric.color} />
          {/each}
        {/if}
      {/each}
      <g class={['flow-entities', flowActive !== undefined && 'dimmed']}>
        {#each layout.blocks as block (block.column + ':' + block.key)}
          <rect class="flow-node" x={layout.x(block.column)} y={block.y0 + 0.5} width={flowNode} height={Math.max(1, block.y1 - block.y0 - 1)} rx="1.5" fill={traceByKey.get(block.key)?.color} />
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
                stroke={key === next ? traceByKey.get(key)?.color : 'url(#' + gradientId + '-flow-' + traceByKey.get(key)?.index + '-' + traceByKey.get(next)?.index + ')'}
              />
            {/if}
            {#if key !== undefined && column > 0 && entity.keys[column - 1] === undefined}
              <path
                class="flow-thread"
                d={thread(layout.x(column) - layout.step / 2, layout.top, layout.x(column), center)}
                stroke={'url(#' + gradientId + '-flow-in-' + traceByKey.get(key)?.index + ')'}
              />
            {/if}
          {/each}
        {/each}
      </g>
      <line class="flow-baseline" x1={0} x2={context.width} y1={layout.baseline + flowGap / 2} y2={layout.baseline + flowGap / 2} />
      {#if flowActive !== undefined}
        <path class="flow-route" d={route(layout, flowActive, flow.entities[flowActive].keys)} />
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
          const value = flow.totals[flowColumn!][key];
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
      {#each endLabels(layout, flow.periods.length - 1) as block (block.key)}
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
      {#if flowHover !== undefined && flowColumn !== undefined}
        {#key flowHover + ':' + flowColumn}
          <!-- Spans the hovered node and its count labels, which the tooltip keeps clear of. -->
          <rect bind:this={flowAnchor} class="flow-anchor" x={layout.x(flowColumn) - flowCounts} y={layout.y[flowHover][flowColumn] + layout.unit / 2} width={flowNode + flowCounts * 2} height={1} />
        {/key}
      {/if}
    </Layer>
    {#if flowHover !== undefined && flowColumn !== undefined}
      {@const key = flow.entities[flowHover].keys[flowColumn]}
      <!-- Anchored to the hovered node instead of the pointer, so it holds still while the pointer scans dense threads. In the top layer, so no clipping ancestor or the viewport edge cuts it. -->
      <div class="flow-tooltip" use:showInTopLayer {@attach placeFlowTooltip(layout.x(flowColumn) > context.width / 2 ? 'left' : 'right')} style={flowTooltipStyle}>
        <div class="metric-tooltip">
          <span class="axis-label">{flow.entities[flowHover].name}</span>
          <div class="metric-tooltip-value">
            <span class="dot" style:background={key && traceByKey.get(key)?.color} aria-hidden="true"></span>
            <span>{key && traceByKey.get(key)?.label} · {flow.periods[flowColumn]}</span>
          </div>
        </div>
      </div>
    {/if}
  {/snippet}
</Chart>
<span class="sr-only" aria-live="polite">
  {flowFocused && flowHover !== undefined && flowColumn !== undefined
    ? flow.entities[flowHover].name +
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
    <strong>{flow.entities[flowPinned].name}</strong>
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

<style>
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
  .secondary {
    fill: none;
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
    outline: none;
    cursor: pointer;
  }
  .flow-anchor {
    fill: none;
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
    inset: auto;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: visible;
    background: none;
    color: inherit;
    pointer-events: none;
  }
  /* Fills the width placement gives the wrapper: the bubble's own cap or the room beside the node, whichever is smaller. */
  .flow-tooltip .metric-tooltip {
    width: auto;
    overflow-wrap: anywhere;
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
</style>
