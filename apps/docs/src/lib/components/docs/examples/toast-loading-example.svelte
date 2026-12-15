<script>
  import { AesirButton, toast } from '@aesir/svelte';
  let id = $state();
  function finish() {
    toast.update(id, { title: 'Report ready', variant: 'success' });
    id = undefined;
  }
</script>

<AesirButton disabled={id !== undefined} onclick={() => (id = toast.loading('Preparing report'))}>Prepare report</AesirButton>
<AesirButton variant="outline" disabled={id === undefined} onclick={finish}>Finish export</AesirButton>
