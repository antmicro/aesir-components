<script>
  import { AesirButton, AesirProgress } from '@aesir/svelte';

  const total = 4;
  let uploaded = $state(1);
</script>

<div class="batch-upload">
  <AesirProgress label="Upload progress" value={uploaded} max={total} showValue />
  <span role="status">{uploaded} of {total} batches uploaded</span>
  <AesirButton variant="outline" onclick={() => (uploaded = uploaded === total ? 0 : uploaded + 1)}>{uploaded === total ? 'Reset upload' : 'Complete next batch'}</AesirButton>
</div>

<style>
  .batch-upload {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    justify-items: start;
    gap: var(--ds-spacing-3);
  }
  .batch-upload :global([role='progressbar']) {
    width: 100%;
  }
</style>
