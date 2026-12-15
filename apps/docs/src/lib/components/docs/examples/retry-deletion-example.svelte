<script>
  import { AesirAlertDialog, AesirButton } from '@aesir/svelte';

  let open = $state(false);
  let removed = $state(false);
  let attempt = 0;

  async function removeKey() {
    await new Promise((resolve) => setTimeout(resolve, 550));
    if (++attempt === 1) throw new Error('Request timed out');
    removed = true;
  }
</script>

<AesirButton variant="destructive" onclick={() => (open = true)} disabled={removed}>Revoke integration key</AesirButton>
<AesirAlertDialog
  bind:open
  title="Revoke integration key?"
  description="Services using this key will lose access."
  confirmLabel="Revoke key"
  errorText="The request timed out. Try again."
  onconfirm={removeKey}
  destructive
/>
{#if removed}<span role="status">Integration key revoked</span>{/if}
