<script module>
  const keyOf = (path) => path.replace(/^.*\/charts\/(.+?)\/(?:(.+)-)?example\.svelte$/, (_, type, variant) => (variant ? `${type}/${variant}` : type));
  const byName = (modules) => Object.fromEntries(Object.entries(modules).map(([path, value]) => [keyOf(path), value]));

  export const chartExamples = byName(import.meta.glob('/src/routes/docs/charts/*/*example.svelte', { eager: true, import: 'default' }));
  const sources = byName(import.meta.glob('/src/routes/docs/charts/*/*example.svelte', { eager: true, query: '?example', import: 'default' }));
</script>

<script>
  import { DocsExample } from '$lib/components/docs';

  let { name, title, height = 300 } = $props();
  const Example = $derived(chartExamples[name]);
  const type = $derived(name.split('/')[0]);
</script>

<DocsExample {title} source={sources[name]} {height} contentless>
  <div class={['chart-example', { 'full-height': type === 'sparkline' || type === 'radar' }]}>
    <Example />
  </div>
</DocsExample>

<style>
  .chart-example {
    display: grid;
    align-content: center;
    height: 100%;
    padding: var(--ds-spacing-4);
    --aesir-chart-height: 15rem;
  }
  .chart-example.full-height {
    align-content: stretch;
    --aesir-chart-height: auto;
  }
  .chart-example.full-height :global(.aesir-chart) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
</style>
