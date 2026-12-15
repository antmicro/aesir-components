<script>
  import { AesirDrawer, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>View activity</AesirButton>
<AesirDrawer bind:open label="Build activity">Last build passed.</AesirDrawer>
