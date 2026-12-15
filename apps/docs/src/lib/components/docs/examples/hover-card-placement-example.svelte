<script>
  import { AesirHoverCard, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirHoverCard bind:open placement="top">
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Last build</AesirButton>{/snippet}
  {#snippet content()}All 32 tests passed.{/snippet}
</AesirHoverCard>
<p>Preview {open ? 'open' : 'closed'}</p>
