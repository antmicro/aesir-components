<script>
  import { AesirButton, toast } from '@aesir/svelte';

  function showImports() {
    for (let batch = 1; batch <= 10; batch++) toast.success(`Import ${batch} complete`, undefined, { duration: 0 });
  }
</script>

<AesirButton onclick={showImports}>Show import results</AesirButton>
<AesirButton variant="outline" onclick={() => toast.dismiss()}>Dismiss all</AesirButton>
