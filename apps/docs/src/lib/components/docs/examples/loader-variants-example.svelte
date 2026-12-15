<script>
  import { AesirLoader } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirLoader variant="ring" label="Loading projects" />
  <AesirLoader variant="lines" label="Loading projects" />
  <AesirLoader variant="grid" label="Loading projects" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
