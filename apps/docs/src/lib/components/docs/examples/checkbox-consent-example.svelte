<script>
  import { AesirButton, AesirCheckbox } from '@aesir/svelte';
  let message = $state('');
</script>

<form
  class="consent-form"
  onsubmit={(event) => {
    event.preventDefault();
    message = 'Consent recorded.';
  }}
>
  <AesirCheckbox name="consent" value="yes" label="I agree to the terms" required />
  <AesirButton type="submit">Continue</AesirButton>
  {#if message}<output>{message}</output>{/if}
</form>

<style>
  .consent-form {
    display: grid;
    justify-items: start;
    gap: var(--ds-spacing-3);
  }
</style>
