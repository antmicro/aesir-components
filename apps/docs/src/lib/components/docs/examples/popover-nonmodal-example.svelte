<script>
  import { AesirButton, AesirPopover } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirPopover modal={false} bind:open contentLabel="Latest release">
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Latest release</AesirButton>{/snippet}
  {#snippet content()}<p>Last deployed 5 minutes ago.</p>{/snippet}
</AesirPopover>
<AesirButton variant="ghost" disabled={!open} onclick={() => (open = false)}>Dismiss details</AesirButton>
