<script>
  import { AesirField } from '@aesir/svelte';
</script>

<AesirField label="Managed role" disabled>
  {#snippet children({ controlId, disabled })}
    <select id={controlId} {disabled}>
      <option value="viewer">Viewer</option>
    </select>
  {/snippet}
</AesirField>
