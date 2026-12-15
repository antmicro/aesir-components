<script>
  import { AesirSidebar, AesirButton } from '@aesir/svelte';

  const items = [
    { id: 'workspace', label: 'Workspace', href: '#overview', items: [{ id: 'projects', label: 'Projects', icon: 'folder', href: '#usage' }] },
    { id: 'account', label: 'Account', href: '#api' }
  ];
  let collapsed = $state(false);
</script>

<AesirButton size="sm" onclick={() => (collapsed = !collapsed)}>Toggle navigation</AesirButton>
<AesirSidebar variant="app" style="--aesir-sidebar-height: auto" {items} label="Workspace" mode="desktop" collapsible collapseTrigger="external" bind:collapsed />
