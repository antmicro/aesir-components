<script>
  import { AesirBadge } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirBadge variant="default">Draft</AesirBadge>
  <AesirBadge variant="secondary">Internal</AesirBadge>
  <AesirBadge variant="outline">Archived</AesirBadge>
  <AesirBadge variant="accent">Featured</AesirBadge>
  <AesirBadge variant="info">Queued</AesirBadge>
  <AesirBadge variant="success">Ready</AesirBadge>
  <AesirBadge variant="warning">Pending</AesirBadge>
  <AesirBadge variant="destructive">Failed</AesirBadge>
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
