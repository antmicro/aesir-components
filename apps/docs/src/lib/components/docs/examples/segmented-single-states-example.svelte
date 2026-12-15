<script>
  import { AesirDateField, AesirTimeField } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirDateField label="Visit date" required />
  <AesirTimeField label="Confirmed arrival" value="09:30" readonly />
  <AesirTimeField label="Return time" disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
