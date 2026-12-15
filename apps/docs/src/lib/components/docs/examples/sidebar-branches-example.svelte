<script>
  import { AesirSidebar } from '@aesir/svelte';

  const items = [
    { id: 'workspace', label: 'Workspace', href: '#overview', items: [{ id: 'projects', label: 'Projects', icon: 'folder', href: '#usage' }] },
    { id: 'account', label: 'Account', href: '#api' }
  ];
</script>

<AesirSidebar variant="app" style="--aesir-sidebar-height: auto" {items} label="Workspace" branchBehavior="split" treeLines stickyBranches autoExpandActive={false} mode="desktop" />
