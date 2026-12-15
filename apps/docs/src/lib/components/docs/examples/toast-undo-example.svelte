<script>
  import { AesirButton, toast } from '@aesir/svelte';

  let archived = $state(false);

  function archive() {
    archived = true;
    toast.success('Report archived', undefined, {
      action: { label: 'Undo', onClick: () => (archived = false) }
    });
  }
</script>

<AesirButton onclick={archive} disabled={archived}>Archive report</AesirButton>
<span role="status">{archived ? 'Archived' : 'Active'}</span>
