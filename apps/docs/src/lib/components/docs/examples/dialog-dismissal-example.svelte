<script>
  import { AesirDialog, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>Review changes</AesirButton>
<AesirDialog bind:open title="Review changes" closeOnEscape={false} closeOnBackdrop={false} showClose={false}>
  Two files changed.
  {#snippet footer({ close })}<AesirButton onclick={close}>Done</AesirButton>{/snippet}
</AesirDialog>
