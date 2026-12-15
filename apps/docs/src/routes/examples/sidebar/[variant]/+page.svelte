<script>
  import SidebarAppExample from '$lib/components/docs/examples/sidebar-app-example.svelte';
  import SidebarDocumentationExample from '$lib/components/docs/examples/sidebar-documentation-example.svelte';
  import { onMount } from 'svelte';

  let { data } = $props();
  let mode = $state('responsive');
  onMount(() => {
    const params = new URL(window.location.href).searchParams;
    const requestedMode = params.get('mode');
    mode = requestedMode === 'desktop' || requestedMode === 'mobile' ? requestedMode : 'responsive';
  });
</script>

<svelte:head><title>{data.variant === 'app' ? 'App sidebar' : 'Documentation tree'}</title></svelte:head>
<main id="main-content" class="sidebar-preview-page" tabindex="-1">
  {#if data.variant === 'app'}<SidebarAppExample {mode} />{:else}<SidebarDocumentationExample {mode} />{/if}
</main>

<style>
  .sidebar-preview-page {
    height: 100dvh;
    min-height: 0;
    overflow: hidden;
  }
  :global(html:has(.sidebar-preview-page)) {
    scrollbar-gutter: auto;
  }
</style>
