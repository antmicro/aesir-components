<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  const items = [
    { label: 'Copy link', value: 'copy' },
    { label: 'Download', value: 'download' }
  ];
</script>

<div class="examples">
  <AesirDropdown placement="bottom" align="start" {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>Start</AesirButton>{/snippet}</AesirDropdown>
  <AesirDropdown placement="top" align="center" {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>Above</AesirButton>{/snippet}</AesirDropdown>
  <AesirDropdown placement="bottom" align="end" {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>End</AesirButton>{/snippet}</AesirDropdown>
</div>

<style>
  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
