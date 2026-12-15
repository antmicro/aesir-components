<script>
  import { AesirContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@aesir/svelte';
</script>

<AesirContextMenu>
  <ContextMenuTrigger><div class="surface">Right-click release notes</div></ContextMenuTrigger>
  <ContextMenuContent aria-label="File actions"><ContextMenuItem>Rename</ContextMenuItem></ContextMenuContent>
</AesirContextMenu>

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
