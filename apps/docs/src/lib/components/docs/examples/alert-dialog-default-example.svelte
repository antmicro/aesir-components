<script>
  import { AesirAlertDialog, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>Publish release</AesirButton>
<AesirAlertDialog bind:open title="Publish release?" description="Everyone in the workspace will see this release." confirmLabel="Publish" />
