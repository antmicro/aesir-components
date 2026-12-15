<script>
  import { AesirResizablePanels } from '@aesir/svelte';
</script>

<div style="width: 100%; height: var(--ds-spacing-40)">
  <AesirResizablePanels orientation="vertical" min={25} max={75}>
    {#snippet first()}Files{/snippet}
    {#snippet second()}Preview{/snippet}
  </AesirResizablePanels>
</div>
