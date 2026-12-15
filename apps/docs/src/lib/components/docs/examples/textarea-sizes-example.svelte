<script>
  import { AesirTextarea } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirTextarea label="Short note" size="sm" rows={2} />
  <AesirTextarea label="Comment" size="default" rows={2} />
  <AesirTextarea label="Summary" size="lg" rows={2} />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
