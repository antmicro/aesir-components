<script>
  import { AesirDatePicker, AesirButton } from '@aesir/svelte';
  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>Choose release date</AesirButton>
<AesirDatePicker label="Release date" bind:open />
