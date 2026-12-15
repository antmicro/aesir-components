<script>
  import { AesirAutocompleteBox } from '@aesir/svelte';
</script>

<AesirAutocompleteBox label="Destination" name="destination" options={['Athens', 'Berlin', 'Warsaw']} allowCustomValue={false} maxResults={2} loop required touched />
