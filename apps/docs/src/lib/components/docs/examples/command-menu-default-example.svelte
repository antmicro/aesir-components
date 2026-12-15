<script>
  import { AesirCommandMenu, AesirButton } from '@aesir/svelte';

  let open = $state(false);
  const groups = [
    {
      label: 'Projects',
      items: [
        { id: 'new', label: 'New project' },
        { id: 'open', label: 'Open project' }
      ]
    }
  ];
</script>

<AesirButton onclick={() => (open = true)}>Find a command</AesirButton>
<AesirCommandMenu bind:open {groups} shortcut={false} />
