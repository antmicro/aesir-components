<script>
  import { AesirProgress } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <AesirProgress size="sm" value={45} label="Upload progress" />
  <AesirProgress size="default" value={45} label="Upload progress" />
  <AesirProgress size="lg" value={45} label="Upload progress" />
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
