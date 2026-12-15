<script>
  import { AesirButton, AesirInput } from '@aesir/svelte';

  let status = $state('Ready to edit');
</script>

<form
  class="example-stack"
  onsubmit={(event) => {
    event.preventDefault();
    status = 'Changes saved';
  }}
  onreset={() => (status = 'Draft reset')}
>
  <AesirInput label="Project name" name="project" value="Release notes" />
  <div class="example-row">
    <AesirButton type="submit">Save changes</AesirButton>
    <AesirButton type="reset" variant="outline">Reset</AesirButton>
  </div>
  <output>{status}</output>
</form>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
  .example-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
