<script>
  import { AesirCollapsible } from '@aesir/svelte';
</script>

<div class="ghost-example">
  <AesirCollapsible variant="ghost" title="Release notes" open>
    <p>Patch 4.2.1 stabilized the retry queue and reduced cold-start wait times for EU workloads. No action is required.</p>
  </AesirCollapsible>
</div>

<style>
  .ghost-example {
    width: min(100%, var(--ds-sizing-lg));
  }

  p {
    margin: 0;
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-sm);
    line-height: var(--ds-font-line-height-lg);
  }
</style>
