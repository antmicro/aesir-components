<script>
  import { AesirInput } from '@aesir/svelte';
</script>

<AesirInput label="Monthly budget" value="50">
  {#snippet leading()}<span>$</span>{/snippet}
  {#snippet trailing()}<span>USD</span>{/snippet}
</AesirInput>
