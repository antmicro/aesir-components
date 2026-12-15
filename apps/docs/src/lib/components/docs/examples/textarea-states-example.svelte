<script>
  import { AesirTextarea } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirTextarea label="Additional notes" optional />
  <AesirTextarea label="Published summary" value="Improves keyboard navigation." disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
