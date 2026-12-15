<script>
  import { AesirTable } from '@aesir/svelte';

  const columns = [{ key: 'service', label: 'Service' }];
  const rows = [
    { id: 'api', service: 'Build API' },
    { id: 'web', service: 'Web console' }
  ];
</script>

<div class="examples-stack">
  <AesirTable variant="default" caption="Default rows" {columns} {rows} />
  <AesirTable variant="striped" caption="Striped rows" {columns} {rows} />
  <AesirTable variant="minimal" caption="Minimal rows" {columns} {rows} />
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
