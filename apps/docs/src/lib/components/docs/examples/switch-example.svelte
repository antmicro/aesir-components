<script>
  import { AesirSwitch } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirSwitch label="Security notifications" checked readonly />
  <AesirSwitch label="SMS alerts" disabled description="Add a phone number to enable SMS alerts." />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
