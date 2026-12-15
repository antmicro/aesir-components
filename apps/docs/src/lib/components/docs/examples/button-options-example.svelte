<script>
  import { AesirButton } from '@aesir/svelte';
</script>

<div class="example-stack">
  <div class="example-row">
    <AesirButton radius="none" width="default" variant="outline">Square</AesirButton>
    <AesirButton radius="full" variant="outline">Pill</AesirButton>
  </div>
  <AesirButton width="full" variant="outline">Full width</AesirButton>
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
  .example-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
