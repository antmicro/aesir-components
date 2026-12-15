<script>
  import { AesirSidebar, AesirButton } from '@aesir/svelte';

  const items = [
    { id: 'workspace', label: 'Workspace', href: '#overview', items: [{ id: 'projects', label: 'Projects', icon: 'folder', href: '#usage' }] },
    { id: 'account', label: 'Account', href: '#api' }
  ];
  let open = $state(false);
</script>

<div class="workspace">
  <AesirButton size="sm" onclick={() => (open = true)}>Browse projects</AesirButton>
  <AesirSidebar {items} label="Workspace" mode="mobile" mobileTrigger="floating" bind:open />
</div>

<style>
  .workspace {
    position: relative;
    width: 100%;
    height: var(--ds-spacing-64);
    --aesir-sidebar-height: 100%;
    overflow: auto;
    transform: translateZ(0);
  }
</style>
