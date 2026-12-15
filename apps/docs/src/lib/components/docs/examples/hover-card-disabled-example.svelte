<script>
  import { AesirHoverCard, AesirButton } from '@aesir/svelte';
</script>

<AesirHoverCard disabled>
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>No build yet</AesirButton>{/snippet}
  {#snippet content()}Build details{/snippet}
</AesirHoverCard>
