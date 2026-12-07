<svelte:options
  customElement={{
    tag: 'aesir-chart',
    props: {
      type: {},
      title: { attribute: 'chart-title' },
      description: {},
      label: {},
      unit: {},
      orientation: {},
      curve: {},
      formatValue: { attribute: 'format-value' },
      x: {},
      y: {},
      seriesKey: { attribute: 'series-key' },
      entityKey: { attribute: 'entity-key' },
      colors: {},
      dots: { type: 'Boolean' },
      bars: { type: 'Boolean' },
      labels: { type: 'Boolean' },
      brush: { type: 'Boolean' },
      zoom: { type: 'Boolean' },
      solid: { type: 'Boolean' },
      radarFill: { type: 'Boolean', attribute: 'radar-fill' },
      axisLabel: { attribute: 'axis-label' },
      from: { type: 'Number' },
      to: { type: 'Number' },
      animateWindow: { type: 'Boolean', attribute: 'animate-window' },
      radarGrid: { attribute: 'radar-grid' },
      arcRange: { attribute: 'arc-range' },
      seriesLayout: { attribute: 'series-layout' },
      radiusKey: { attribute: 'radius-key' },
      radiusRange: { attribute: 'radius-range' },
      yMin: { type: 'Number', attribute: 'y-min' },
      yMax: { type: 'Number', attribute: 'y-max' },
      scale: { type: 'Number' },
      annotations: {},
      valueColors: { attribute: 'value-colors' },
      tooltipLabel: { attribute: 'tooltip-label' },
      selected: {},
      timeZone: { attribute: 'time-zone' },
      loading: { type: 'Boolean' },
      error: {}
    }
  }}
/>

<script>
  import { AesirChart } from '@aesir/svelte/components/aesir-chart';
  import { parseJson } from '../parse.js';

  let { data = [], series = [], colors, arcRange, radiusRange, annotations, valueColors, selected = $bindable(), ...props } = $props();
  const host = $host();

  function pin(next) {
    selected = next;
    host.dispatchEvent(new CustomEvent('change', { detail: { selected: next }, bubbles: true, composed: true }));
  }
</script>

<AesirChart
  {...props}
  data={parseJson(data)}
  series={parseJson(series)}
  colors={parseJson(colors)}
  arcRange={parseJson(arcRange)}
  radiusRange={parseJson(radiusRange)}
  annotations={parseJson(annotations)}
  valueColors={parseJson(valueColors)}
  bind:selected={() => selected, pin}
  onselect={(selection) => host.dispatchEvent(new CustomEvent('select', { detail: selection, bubbles: true, composed: true }))}
/>

<style>
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
</style>
