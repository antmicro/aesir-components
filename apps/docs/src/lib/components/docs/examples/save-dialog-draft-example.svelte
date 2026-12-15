<script>
  import { AesirButton, AesirDialog, AesirInput } from '@aesir/svelte';

  let open = $state(false);
  let workspace = $state('Design System');
  let draft = $state('');

  function edit() {
    draft = workspace;
    open = true;
  }
</script>

<AesirButton variant="outline" onclick={edit}>Rename workspace</AesirButton>
<span role="status">{workspace}</span>

<AesirDialog bind:open title="Rename workspace" description="This name appears in workspace navigation.">
  <AesirInput label="Workspace name" bind:value={draft} />
  {#snippet footer({ close })}
    <AesirButton variant="ghost" onclick={close}>Cancel</AesirButton>
    <AesirButton
      disabled={!draft.trim()}
      onclick={() => {
        workspace = draft.trim();
        close();
      }}
    >
      Save name
    </AesirButton>
  {/snippet}
</AesirDialog>
