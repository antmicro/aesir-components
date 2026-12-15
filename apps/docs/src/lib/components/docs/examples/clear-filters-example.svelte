<script>
  import { AesirButton, AesirEmptyState } from '@aesir/svelte';
  let filtered = $state(true);
</script>

{#if filtered}
  <AesirEmptyState title="No matching deployments" description="There were no failed deployments this week.">
    {#snippet actions()}<AesirButton onclick={() => (filtered = false)}>Clear status filter</AesirButton>{/snippet}
  </AesirEmptyState>
{:else}
  <p role="status">Showing all deployments</p>
  <AesirButton variant="outline" onclick={() => (filtered = true)}>Show failed only</AesirButton>
{/if}
