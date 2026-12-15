<script>
  import { AesirRadio } from '@aesir/svelte';
  let method = $state('');
</script>

<fieldset class="radio-example">
  <legend>Shipping method (required)</legend>
  <AesirRadio name="shipping" label="Standard" value="standard" bind:group={method} required />
  <AesirRadio name="shipping" label="Express" value="express" bind:group={method} required />
</fieldset>

<style>
  .radio-example {
    display: grid;
    border: 0;
    gap: var(--ds-spacing-3);
  }

  .radio-example legend {
    margin-bottom: var(--ds-spacing-3);
  }
</style>
