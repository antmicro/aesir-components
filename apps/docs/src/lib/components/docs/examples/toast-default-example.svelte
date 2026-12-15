<script>
  import { AesirButton, AesirToaster, toast } from '@aesir/svelte';
</script>

<AesirToaster />
<AesirButton onclick={() => toast({ title: 'Draft saved' })}>Save draft</AesirButton>
