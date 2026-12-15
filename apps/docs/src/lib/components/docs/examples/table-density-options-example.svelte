<script>
  import { AesirTable } from '@aesir/svelte';

  const columns = [{ key: 'service', label: 'Service' }];
  const rows = [{ service: 'Build API' }];
</script>

<div class="examples-stack">
  <AesirTable density="xs" caption="Extra small" {columns} {rows} />
  <AesirTable density="sm" caption="Small" {columns} {rows} />
  <AesirTable density="md" caption="Medium" {columns} {rows} />
  <AesirTable density="lg" caption="Large" {columns} {rows} />
  <AesirTable density="xl" caption="Extra large" {columns} {rows} />
  <AesirTable density="default" caption="Default" {columns} {rows} />
  <AesirTable density="compact" caption="Compact" {columns} {rows} />
</div>

<style>
  .examples-stack {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--ds-spacing-40)), 1fr));
    gap: var(--ds-spacing-3);
  }
</style>
