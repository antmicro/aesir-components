<script>
  import { AesirInput } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirInput label="Compact search" size="sm" />
  <AesirInput label="Project name" size="default" />
  <AesirInput label="Workspace name" size="lg" />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
