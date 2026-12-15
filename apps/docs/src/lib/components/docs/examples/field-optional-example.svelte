<script>
  import { AesirField } from '@aesir/svelte';
</script>

<AesirField label="Backup role" optional>
  {#snippet children({ controlId })}
    <select id={controlId}>
      <option value="">Unassigned</option>
      <option value="viewer">Viewer</option>
      <option value="editor">Editor</option>
    </select>
  {/snippet}
</AesirField>
