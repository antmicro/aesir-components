<script>
  import { AesirField } from '@aesir/svelte';
</script>

<AesirField label="Repository URL" required error="Enter the repository URL.">
  {#snippet children({ controlId, required, describedBy, invalid })}
    <input id={controlId} type="url" {required} aria-describedby={describedBy} aria-invalid={invalid} />
  {/snippet}
</AesirField>
