<script>
  import { AesirNavbar } from '@aesir/svelte';

  const brand = { label: 'Workspace', href: '#overview' };
  const items = [
    {
      label: 'Reference',
      items: [
        { label: 'Overview', href: '#overview' },
        { label: 'API', href: '#api' }
      ]
    }
  ];
</script>

<AesirNavbar menuTrigger="hover" menuOpenDelay={150} {brand} {items} />
