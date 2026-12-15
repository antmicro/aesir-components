<script>
  import { AesirAutocompleteBox } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirAutocompleteBox label="Origin" options={['Athens', 'Berlin', 'Warsaw']} required error="Choose an origin." errorPlacement="message" />
  <AesirAutocompleteBox label="Destination" options={['Athens', 'Berlin', 'Warsaw']} required error="Choose a destination." errorPlacement="label" />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
