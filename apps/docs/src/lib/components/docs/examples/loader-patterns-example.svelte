<script>
  import { AesirLoader } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirLoader variant="grid" pattern="pulse" label="Loading projects" />
  <AesirLoader variant="grid" pattern="wave" label="Loading projects" />
  <AesirLoader variant="grid" pattern="orbit" label="Loading projects" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
