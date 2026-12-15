<script>
  import { AesirField } from '@aesir/svelte';
</script>

<div class="role-field">
  <AesirField label="Role" description="Controls access to this workspace." required>
    {#snippet children({ controlId, describedBy, required })}
      <select id={controlId} aria-describedby={describedBy} {required}>
        <option value="" disabled selected>Select a role</option>
        <option value="viewer">Viewer</option>
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
    {/snippet}
  </AesirField>
</div>

<style>
  .role-field {
    width: min(100%, var(--ds-sizing-md));
  }
  .role-field select {
    width: 100%;
    min-height: var(--ds-spacing-10);
  }
</style>
