<script>
  import { AesirNavbar, AesirButton } from '@aesir/svelte';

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
  let mobileOpen = $state(false);
</script>

<AesirNavbar {brand} {items} bind:mobileOpen />
{#if mobileOpen}<AesirButton onclick={() => (mobileOpen = false)}>Close navigation</AesirButton>{/if}
