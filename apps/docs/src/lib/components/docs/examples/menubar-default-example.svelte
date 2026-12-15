<script>
  import { AesirMenubar } from '@aesir/svelte';

  const menus = [
    {
      label: 'View',
      items: [
        { label: 'Zoom in', value: 'in' },
        { label: 'Zoom out', value: 'out' }
      ]
    }
  ];
</script>

<AesirMenubar {menus} />
