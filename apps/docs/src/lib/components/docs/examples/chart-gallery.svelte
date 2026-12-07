<script>
  import { AesirIcon } from '@aesir/svelte';
  import { resolveInternalHref } from '$lib/utils.js';
  import { chartExamples } from './chart-example.svelte';

  const types = ['area', 'line', 'bar', 'pie', 'radar', 'arc', 'scatter', 'sparkline', 'waterfall', 'flow'].filter((type) => chartExamples[type]);
</script>

<div class="chart-gallery">
  {#each types as type (type)}
    {@const Example = chartExamples[type]}
    <div>
      <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- Static docs use explicit .html routes. -->
      <a class="chart-link" href={resolveInternalHref('/docs/charts/' + type + '/')}>
        {type[0].toUpperCase() + type.slice(1)}
        <AesirIcon name="arrow-up-right" size={14} />
      </a>
      <div class="chart-card">
        <Example />
      </div>
    </div>
  {/each}
</div>

<style>
  .chart-gallery {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, max(18rem, 45%)), 1fr));
    align-items: start;
    gap: var(--ds-spacing-5) var(--ds-spacing-3);
    margin-block: var(--ds-spacing-5);
  }
  .chart-link {
    display: inline-flex;
    align-items: center;
    gap: var(--ds-spacing-1);
    margin-bottom: var(--ds-spacing-2);
    font-weight: var(--ds-font-weight-medium);
  }
  .chart-card {
    padding: var(--ds-spacing-4);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-xl);
    background: var(--ds-background-secondary);
    --aesir-chart-height: 12rem;
  }
  .chart-card :global(:is([data-chart-type='radar'], [data-chart-type='arc'])) {
    --aesir-chart-height: 14rem;
  }
</style>
