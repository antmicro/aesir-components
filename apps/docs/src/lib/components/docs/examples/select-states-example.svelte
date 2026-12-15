<script>
  import { AesirSelect } from '@aesir/svelte';

  const owners = [
    { value: 'elena', label: 'Elena Gomez' },
    { value: 'morgan', label: 'Morgan Hall' }
  ];
</script>

<div class="example-stack">
  <AesirSelect label="Owner" options={owners} required loop={false} />
  <AesirSelect label="Reviewer" options={owners} value="elena" disabled />
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
