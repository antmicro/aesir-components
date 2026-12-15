<script>
  import { AesirButton, AesirPopover } from '@aesir/svelte';
</script>

<AesirPopover contentLabel="Deployment details">
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Deployment details</AesirButton>{/snippet}
  {#snippet content()}<p>Last deployed 5 minutes ago.</p>{/snippet}
</AesirPopover>
