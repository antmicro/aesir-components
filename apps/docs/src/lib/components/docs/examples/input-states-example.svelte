<script>
  import { AesirInput } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirInput label="Apartment" optional />
  <AesirInput label="Street address" required />
  <AesirInput label="Managed region" value="Europe" disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
