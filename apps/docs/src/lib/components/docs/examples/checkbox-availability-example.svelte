<script>
  import { AesirCheckbox } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirCheckbox label="Required policy" checked readonly />
  <AesirCheckbox label="Premium reports" disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
