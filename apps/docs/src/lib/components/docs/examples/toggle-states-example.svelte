<script>
  import { AesirToggle } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirToggle pressed>Show grid</AesirToggle>
  <AesirToggle disabled>Show guides</AesirToggle>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
