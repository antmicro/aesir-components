<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  const items = [
    { label: 'Copy link', value: 'copy' },
    { label: 'Download', value: 'download' }
  ];
</script>

<AesirDropdown {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>File actions</AesirButton>{/snippet}</AesirDropdown>
