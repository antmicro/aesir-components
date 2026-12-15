<script>
  import { AesirCheckbox } from '@aesir/svelte';

  let reports = $state(true);
  let invoices = $state(false);
  const all = $derived(reports && invoices);

  function selectBoth(checked) {
    reports = checked;
    invoices = checked;
  }
</script>

<fieldset class="file-selection">
  <legend>Exports</legend>
  <AesirCheckbox label="Select all" bind:checked={() => all, selectBoth} indeterminate={reports !== invoices} />
  <AesirCheckbox label="Reports" bind:checked={reports} />
  <AesirCheckbox label="Invoices" bind:checked={invoices} />
</fieldset>

<style>
  .file-selection {
    display: grid;
    gap: var(--ds-spacing-2);
    border: 0;
  }

  .file-selection legend {
    margin-bottom: var(--ds-spacing-3);
  }
</style>
