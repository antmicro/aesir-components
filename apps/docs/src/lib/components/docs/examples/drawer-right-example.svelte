<script>
  import { AesirDrawer, AesirButton } from '@aesir/svelte';

  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>View details</AesirButton>
<AesirDrawer bind:open side="right" label="Project details">Private repository · 4 members</AesirDrawer>
