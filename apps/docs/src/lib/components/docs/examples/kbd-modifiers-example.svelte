<script>
  import { AesirKbd } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirKbd meta>K</AesirKbd>
  <AesirKbd meta shift>P</AesirKbd>
  <AesirKbd alt>F</AesirKbd>
  <AesirKbd ctrl>Enter</AesirKbd>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
