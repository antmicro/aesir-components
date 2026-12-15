<script>
  import { AesirAutocompleteBox, AesirButton } from '@aesir/svelte';
  let open = $state(false);
</script>

<AesirButton onclick={() => (open = true)}>Choose city</AesirButton>
<AesirAutocompleteBox label="City" options={['Athens', 'Berlin', 'Warsaw']} bind:open />
