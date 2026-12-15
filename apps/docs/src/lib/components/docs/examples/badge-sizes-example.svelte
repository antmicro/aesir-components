<script>
  import { AesirBadge } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirBadge size="xs">Ready</AesirBadge>
  <AesirBadge size="sm">Ready</AesirBadge>
  <AesirBadge size="default">Ready</AesirBadge>
  <AesirBadge size="lg">Ready</AesirBadge>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
