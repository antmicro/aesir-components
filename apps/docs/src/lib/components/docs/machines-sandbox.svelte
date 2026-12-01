<script>
  import { resolveInternalHref } from '$lib/utils.js';
  import DocsExample from './docs-example.svelte';
  import source from '../../../../../../packages/aesir-html/examples/machines.html?example';

  let viewport = $state('desktop');
  const height = $derived(viewport === 'mobile' ? 640 : 768);
  const href = '/vendor/machines/index.html';
</script>

<DocsExample title="Machines" {source} language="html" bind:viewport {height} openHref={href} contentless>
  <iframe src={resolveInternalHref(href)} title="Machines HTML example" loading="lazy" {height}></iframe>
</DocsExample>

<style>
  iframe {
    display: block;
    width: 100%;
    border: 0;
    background: var(--ds-background);
  }
</style>
