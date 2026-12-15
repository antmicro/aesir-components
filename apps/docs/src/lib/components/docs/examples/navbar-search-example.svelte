<script>
  import { AesirNavbar, AesirCommandMenu } from '@aesir/svelte';

  let open = $state(false);
  const items = [
    { label: 'Overview', href: '#overview' },
    { label: 'API', href: '#api' }
  ];
</script>

<AesirNavbar brand={{ label: 'Workspace', href: '#overview' }} {items} onsearch={() => (open = true)} searchLabel="Search workspace" />
<AesirCommandMenu bind:open label="Search workspace" shortcut={false} groups={[{ label: 'Pages', items }]} />
