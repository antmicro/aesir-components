<script>
  import { AesirRadio } from '@aesir/svelte';
  let delivery = $state('pickup');
</script>

<fieldset class="radio-example">
  <legend>Delivery method</legend>
  <AesirRadio name="delivery" value="pickup" label="Pickup" bind:group={delivery} />
  <AesirRadio name="delivery" value="courier" label="Courier" bind:group={delivery} />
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
