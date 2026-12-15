<script>
  import { AesirProgress } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <AesirProgress variant="default" value={42} showValue label="Uploading" />
  <AesirProgress variant="success" value={100} showValue label="Upload complete" />
  <AesirProgress variant="warning" value={68} showValue label="Quota almost reached" />
  <AesirProgress variant="destructive" value={31} showValue label="Upload interrupted" />
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
