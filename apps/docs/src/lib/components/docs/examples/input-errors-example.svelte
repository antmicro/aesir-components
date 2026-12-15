<script>
  import { AesirInput } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirInput label="Repository URL" type="url" errorPlacement="message" error="Enter an HTTPS URL." />
  <AesirInput label="Branch" errorPlacement="label" error="Enter a branch name." />
  <AesirInput label="Commit" reserveMessageSpace />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
