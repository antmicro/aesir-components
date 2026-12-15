<script>
  import { AesirSkeleton } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirSkeleton radius="sm" width="2.5rem" height="2.5rem" />
  <AesirSkeleton radius="md" width="2.5rem" height="2.5rem" />
  <AesirSkeleton radius="lg" width="2.5rem" height="2.5rem" />
  <AesirSkeleton radius="full" width="2.5rem" height="2.5rem" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
