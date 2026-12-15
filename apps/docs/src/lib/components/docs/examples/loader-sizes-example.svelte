<script>
  import { AesirLoader } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirLoader size="sm" label="Loading projects" />
  <AesirLoader size="default" label="Loading projects" />
  <AesirLoader size="lg" label="Loading projects" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
