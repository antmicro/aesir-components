<script>
  import { AesirTextarea } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirTextarea label="Comment" resize="vertical" rows={2} />
  <AesirTextarea label="Internal note" resize="none" rows={2} />
  <AesirTextarea label="Release notes" resize="auto" rows={2} />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
