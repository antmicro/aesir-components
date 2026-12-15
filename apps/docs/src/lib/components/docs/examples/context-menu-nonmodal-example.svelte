<script>
  import { AesirContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirContextMenu bind:open modal={false}>
  <ContextMenuTrigger><div class="surface">Right-click project notes</div></ContextMenuTrigger>
  <ContextMenuContent aria-label="Note actions"><ContextMenuItem>Rename</ContextMenuItem></ContextMenuContent>
</AesirContextMenu>
<p>Menu {open ? 'open' : 'closed'}</p>

<style>
  .surface {
    display: grid;
    min-height: 8rem;
    place-items: center;
    padding: var(--ds-spacing-6);
    border: 1px dashed var(--ds-border);
    border-radius: var(--ds-radius-lg);
    color: var(--ds-foreground-muted);
  }
</style>
