<script>
  import { AesirTextarea } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirTextarea label="Summary" required error="Add a summary." errorPlacement="message" />
  <AesirTextarea label="Reason" required error="Add a reason." errorPlacement="label" />
  <AesirTextarea label="Notes" reserveMessageSpace />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
