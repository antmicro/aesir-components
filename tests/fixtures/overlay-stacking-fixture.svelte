<script>
  import {
    AesirAlertDialog,
    AesirAutocompleteBox,
    AesirButton,
    AesirContextMenu,
    AesirDatePicker,
    AesirDateRangePicker,
    AesirDialog,
    AesirDrawer,
    AesirDropdown,
    AesirHoverCard,
    AesirMenubar,
    AesirPopover,
    AesirSelect,
    AesirTagInput,
    AesirTooltip,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger
  } from '../../src/index.js';

  let { container = 'dialog', child = 'dropdown' } = $props();
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' }
  ];
</script>

{#snippet body()}
  {#if child === 'dropdown'}
    <AesirDropdown items={[{ label: 'Edit', value: 'edit' }]} label="Row actions">
      {#snippet trigger(props)}<AesirButton {...props}>Actions</AesirButton>{/snippet}
    </AesirDropdown>
  {:else if child === 'select'}
    <AesirSelect label="Letter" {options} />
  {:else if child === 'popover'}
    <AesirPopover>
      {#snippet trigger(props)}<button type="button" {...props}>Details</button>{/snippet}
      {#snippet content()}<p>Popover body</p>{/snippet}
    </AesirPopover>
  {:else if child === 'hover-card'}
    <AesirHoverCard openDelay={0} closeDelay={0}>
      {#snippet trigger(props)}<button type="button" {...props}>Preview</button>{/snippet}
      {#snippet content()}<span>Preview details</span>{/snippet}
    </AesirHoverCard>
  {:else if child === 'tooltip'}
    <AesirTooltip content="Tooltip text" delay={0}>
      {#snippet trigger(props)}<button type="button" {...props}>Help</button>{/snippet}
    </AesirTooltip>
  {:else if child === 'autocomplete'}
    <AesirAutocompleteBox label="City" {options} />
  {:else if child === 'tag-input'}
    <AesirTagInput label="Topics" {options} />
  {:else if child === 'date-picker'}
    <AesirDatePicker label="Send date" value="2026-10-08" />
  {:else if child === 'date-range-picker'}
    <AesirDateRangePicker label="Window" locale="en-US" value={{ start: '2026-10-08', end: '2026-10-10' }} />
  {:else if child === 'menubar'}
    <AesirMenubar menus={[{ label: 'File', value: 'file', items: [{ label: 'New file' }] }]} />
  {:else if child === 'context-menu'}
    <AesirContextMenu>
      <ContextMenuTrigger><button type="button">Surface</button></ContextMenuTrigger>
      <ContextMenuContent aria-label="Surface actions"><ContextMenuItem>Copy</ContextMenuItem></ContextMenuContent>
    </AesirContextMenu>
  {/if}
{/snippet}

{#if container === 'dialog'}
  <AesirDialog open title="Settings">{@render body()}</AesirDialog>
{:else if container === 'drawer'}
  <AesirDrawer open title="Settings">{@render body()}</AesirDrawer>
{:else if container === 'drawer-right'}
  <AesirDrawer open side="right" title="Settings">{@render body()}</AesirDrawer>
{:else if container === 'alert-dialog'}
  <AesirAlertDialog open title="Confirm" confirmLabel="OK">{@render body()}</AesirAlertDialog>
{:else if container === 'popover'}
  <AesirPopover open>
    {#snippet trigger(props)}<button type="button" {...props}>Panel</button>{/snippet}
    {#snippet content()}{@render body()}{/snippet}
  </AesirPopover>
{:else}
  {@render body()}
{/if}
