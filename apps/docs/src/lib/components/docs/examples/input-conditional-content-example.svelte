<script>
  import { AesirInput, AesirSwitch } from '@aesir/svelte';
  let showCurrency = $state(false);
</script>

<div class="fields">
  <AesirSwitch label="Show currency" bind:checked={showCurrency} />
  <AesirInput label="Monthly budget" value="50" leadingVisible={showCurrency} trailingVisible={showCurrency}>
    {#snippet leading()}<span>$</span>{/snippet}
    {#snippet trailing()}<span>USD</span>{/snippet}
  </AesirInput>
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
