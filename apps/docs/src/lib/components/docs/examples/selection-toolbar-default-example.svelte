<script>
  import { AesirButton, AesirSelectionToolbar } from '@aesir/svelte';

  let count = $state(0);
</script>

<AesirButton onclick={() => (count = 3)}>Select three files</AesirButton>
<AesirSelectionToolbar {count} onclear={() => (count = 0)} />
