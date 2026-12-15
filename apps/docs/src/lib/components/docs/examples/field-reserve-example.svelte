<script>
  import { AesirField } from '@aesir/svelte';
</script>

<AesirField label="Repository URL" reserveMessageSpace>
  {#snippet children({ controlId })}
    <input id={controlId} type="url" />
  {/snippet}
</AesirField>
