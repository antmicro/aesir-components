<script>
  import { AesirCheckbox } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirCheckbox label="All reports" checked />
  <AesirCheckbox label="Some reports" indeterminate />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
