<script>
  import { AesirInput } from '@aesir/svelte';
  let url = $state('http://example.org/repo');
  const message = $derived(url && !url.startsWith('https://') ? 'Use an HTTPS URL.' : '');
</script>

<AesirInput label="Repository URL" type="url" bind:value={url} error={message} />
