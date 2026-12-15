<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  const items = [
    { label: 'Copy link', value: 'copy' },
    { label: 'Download', value: 'download' }
  ];
</script>

<AesirDropdown openOnHover modal={false} {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>Quick actions</AesirButton>{/snippet}</AesirDropdown>
