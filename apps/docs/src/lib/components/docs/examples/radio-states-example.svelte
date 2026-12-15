<script>
  import { AesirRadio } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirRadio label="Assigned plan" name="assigned" group="pro" value="pro" readonly />
  <AesirRadio label="Enterprise trial" name="trial" value="trial" description="Trials resume next month." disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
