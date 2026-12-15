<script>
  import { onMount } from 'svelte';
  import { resolveInternalHref } from '$lib/utils.js';
  import DocsExample from './docs-example.svelte';

  let { title, route, source } = $props();
  let viewport = $state('desktop');
  const height = $derived(viewport === 'mobile' ? 560 : 520);
  const src = $derived(resolveInternalHref(`${route}?mode=${viewport}`));
  onMount(() => {
    if (window.matchMedia('(max-width: 40rem)').matches) viewport = 'mobile';
  });
</script>

<DocsExample {title} {source} bind:viewport {height} openHref={route} contentless>
  <iframe {title} {src} loading="lazy" {height}></iframe>
</DocsExample>

<style>
  iframe {
    display: block;
    width: 100%;
    border: 0;
    background: var(--ds-background);
  }
</style>
