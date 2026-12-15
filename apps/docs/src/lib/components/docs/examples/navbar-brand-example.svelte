<script>
  import { AesirNavbar } from '@aesir/svelte';

  const brand = { label: 'Workspace', href: '#overview' };
  const items = [
    { label: 'Overview', href: '#overview', active: true },
    { label: 'API', href: '#api' }
  ];
</script>

<AesirNavbar layout="full" brandPosition="center" {brand} {items} />
