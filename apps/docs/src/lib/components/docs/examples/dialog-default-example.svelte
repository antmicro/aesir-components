<script>
  import { AesirDialog, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>View release</AesirButton>
<AesirDialog bind:open title="Release details">Version 2.4 is ready to deploy.</AesirDialog>
