<script>
  import { AesirAlert, AesirButton } from '@aesir/svelte';
  let loaded = $state(false);
</script>

{#if loaded}
  <AesirAlert role="status" variant="success" title="Projects loaded" description="The workspace is up to date." />
{:else}
  <AesirAlert variant="destructive" title="Projects could not load" description="The request timed out.">
    {#snippet action()}
      <AesirButton size="sm" variant="outline" onclick={() => (loaded = true)}>Retry</AesirButton>
    {/snippet}
  </AesirAlert>
{/if}
