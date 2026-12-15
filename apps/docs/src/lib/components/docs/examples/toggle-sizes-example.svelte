<script>
  import { AesirIcon, AesirToggle } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirToggle size="sm">Bold</AesirToggle>
  <AesirToggle size="default">Bold</AesirToggle>
  <AesirToggle size="lg">Bold</AesirToggle>
  <AesirToggle size="icon-sm" aria-label="Bold"><AesirIcon name="bold" /></AesirToggle>
  <AesirToggle size="icon" aria-label="Bold"><AesirIcon name="bold" /></AesirToggle>
  <AesirToggle size="icon-lg" aria-label="Bold"><AesirIcon name="bold" /></AesirToggle>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
