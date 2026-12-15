<script>
  import { AesirButton, AesirSelectionToolbar } from '@aesir/svelte';

  let visible = $state(true);
</script>

<AesirButton onclick={() => (visible = !visible)}>Toggle selection actions</AesirButton>
<AesirSelectionToolbar position="inline" {visible} count={2} onclear={() => (visible = false)}>
  {#snippet actions()}<AesirButton variant="ghost" onclick={() => (visible = false)}>Archive</AesirButton>{/snippet}
</AesirSelectionToolbar>
