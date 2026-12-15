<script>
  import { AesirButton, AesirSelect } from '@aesir/svelte';

  const owners = [
    { value: 'elena', label: 'Elena Gomez' },
    { value: 'morgan', label: 'Morgan Hall' }
  ];
  let owner = $state('');
  let open = $state(false);
</script>

<div class="example-stack">
  <AesirSelect label="Owner" options={owners} bind:open bind:value={owner} />
  <AesirButton variant="outline" onclick={() => (owner = '')} disabled={!owner}>Clear selection</AesirButton>
  <output>{open ? 'Choosing an owner' : owner ? 'Owner selected' : 'No owner selected'}</output>
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
