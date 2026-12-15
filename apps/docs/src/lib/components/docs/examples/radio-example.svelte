<script>
  import { AesirRadio } from '@aesir/svelte';

  let plan = $state('pro');
</script>

<fieldset class="radio-example">
  <legend>Plan</legend>
  <AesirRadio name="plan" bind:group={plan} value="free" label="Free" description="For personal experiments." />
  <AesirRadio name="plan" bind:group={plan} value="pro" label="Pro" description="For production applications." />
  <AesirRadio name="plan" bind:group={plan} value="enterprise" label="Enterprise" description="Advanced controls and support." />
</fieldset>

<style>
  .radio-example {
    display: grid;
    border: 0;
    gap: var(--ds-spacing-4);
  }

  .radio-example legend {
    margin-bottom: var(--ds-spacing-3);
  }
</style>
