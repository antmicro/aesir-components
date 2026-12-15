<script>
  import { AesirTagInput, AesirButton } from '@aesir/svelte';
  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>Choose teams</AesirButton>
<AesirTagInput label="Teams" options={['Design', 'Research', 'Support']} bind:open />
