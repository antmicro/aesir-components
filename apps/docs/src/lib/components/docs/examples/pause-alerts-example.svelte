<script>
  import { AesirSwitch } from '@aesir/svelte';
  let enabled = $state(true);
</script>

<AesirSwitch label="Incident alerts" bind:checked={enabled} />
<span role="status">{enabled ? 'Alerts enabled' : 'Alerts paused'}</span>
