<script>
  import { AesirButton } from '@aesir/svelte';

  let pending = $state(false);
  let published = $state(false);

  async function publish() {
    pending = true;
    await new Promise((resolve) => setTimeout(resolve, 750));
    published = true;
    pending = false;
  }
</script>

<AesirButton variant="accent" disabled={pending || published} onclick={publish}>{pending ? 'Publishing…' : 'Publish draft'}</AesirButton>
<AesirButton variant="outline" disabled={pending || !published} onclick={() => (published = false)}>Restore draft</AesirButton>
<span role="status">{published ? 'Published' : 'Draft'}</span>
