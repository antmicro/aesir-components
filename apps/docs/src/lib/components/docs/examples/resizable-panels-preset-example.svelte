<script>
  import { AesirButton, AesirResizablePanels } from '@aesir/svelte';

  let size = $state(35);
</script>

<AesirButton onclick={() => (size = size === 35 ? 65 : 35)}>Switch layout</AesirButton>
<output>Files: {Math.round(size)}%</output>
<div style="width: 100%; height: var(--ds-spacing-40)">
  <AesirResizablePanels animate bind:size>
    {#snippet first()}Files{/snippet}
    {#snippet second()}Preview{/snippet}
  </AesirResizablePanels>
</div>
