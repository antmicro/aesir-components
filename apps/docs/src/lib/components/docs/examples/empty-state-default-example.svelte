<script>
  import { AesirEmptyState, AesirIcon } from '@aesir/svelte';
</script>

<AesirEmptyState title="No releases yet">
  {#snippet icon()}<AesirIcon name="package" />{/snippet}
</AesirEmptyState>
