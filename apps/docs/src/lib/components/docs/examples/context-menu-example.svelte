<script>
  import { AesirButton, AesirContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@aesir/svelte';
  let selected = $state('Right-click the surface');
</script>

<AesirContextMenu style="width: 100%">
  <ContextMenuTrigger>
    <div class="surface"><AesirButton variant="outline">{selected}</AesirButton></div>
  </ContextMenuTrigger>
  <ContextMenuContent aria-label="File actions">
    <ContextMenuItem icon="copy" shortcut="C" onclick={() => (selected = 'Copied')}>Copy</ContextMenuItem>
    <ContextMenuItem icon="edit" shortcut="E" onclick={() => (selected = 'Renamed')}>Rename</ContextMenuItem>
    <ContextMenuItem disabled>Archive</ContextMenuItem>
    <ContextMenuItem icon="trash-2" variant="destructive" onclick={() => (selected = 'Deleted')}>Delete</ContextMenuItem>
  </ContextMenuContent>
</AesirContextMenu>

<style>
  .surface {
    width: 100%;
    display: grid;
    min-height: 12rem;
    box-sizing: border-box;
    place-items: center;
    padding: var(--ds-spacing-6);
    border: 1px dashed var(--ds-border);
    border-radius: var(--ds-radius-lg);
  }
</style>
