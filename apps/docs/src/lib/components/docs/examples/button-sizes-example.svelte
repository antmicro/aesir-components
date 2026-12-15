<script>
  import { AesirButton, AesirIcon } from '@aesir/svelte';
</script>

<div class="example-row">
  <AesirButton size="sm">Small</AesirButton>
  <AesirButton size="default">Default</AesirButton>
  <AesirButton size="lg">Large</AesirButton>
  <AesirButton size="icon-sm" aria-label="Settings"><AesirIcon name="settings" /></AesirButton>
  <AesirButton size="icon" aria-label="Settings"><AesirIcon name="settings" /></AesirButton>
  <AesirButton size="icon-lg" aria-label="Settings"><AesirIcon name="settings" /></AesirButton>
</div>

<style>
  .example-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
