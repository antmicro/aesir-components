<script>
  import { AesirHoverCard, AesirButton } from '@aesir/svelte';
</script>

<AesirHoverCard>
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Review team</AesirButton>{/snippet}
  {#snippet content()}3 reviewers assigned.{/snippet}
</AesirHoverCard>
