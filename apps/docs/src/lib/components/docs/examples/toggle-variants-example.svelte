<script>
  import { AesirToggle } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirToggle variant="default">Show grid</AesirToggle>
  <AesirToggle variant="outline">Show grid</AesirToggle>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
