<script>
  import { AesirButton, AesirPopover } from '@aesir/svelte';
</script>

<div class="examples">
  <AesirPopover placement="bottom" align="start" contentLabel="Deployment details">
    {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Start</AesirButton>{/snippet}
    {#snippet content()}<p>Last deployed 5 minutes ago.</p>{/snippet}
  </AesirPopover>
  <AesirPopover placement="top" align="center" contentLabel="Deployment details">
    {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Above</AesirButton>{/snippet}
    {#snippet content()}<p>Last deployed 5 minutes ago.</p>{/snippet}
  </AesirPopover>
  <AesirPopover placement="bottom" align="end" contentLabel="Deployment details">
    {#snippet trigger(props)}<AesirButton variant="outline" {...props}>End</AesirButton>{/snippet}
    {#snippet content()}<p>Last deployed 5 minutes ago.</p>{/snippet}
  </AesirPopover>
</div>

<style>
  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
