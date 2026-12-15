<script>
  import { AesirScrollArea } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <div style="height: var(--ds-spacing-16); width: min(100%, var(--ds-spacing-48))">
    <AesirScrollArea orientation="horizontal">
      <pre>Build 0382: Compiling the release candidate for the production environment.
Build 0383: Generating debug symbols.
Build 0384: Running integration tests.
Build 0385: Publishing release.</pre>
    </AesirScrollArea>
  </div>
  <div style="height: var(--ds-spacing-16); width: min(100%, var(--ds-spacing-48))">
    <AesirScrollArea orientation="both">
      <pre>Build 0382: Compiling the release candidate for the production environment.
Build 0383: Generating debug symbols.
Build 0384: Running integration tests.
Build 0385: Publishing release.</pre>
    </AesirScrollArea>
  </div>
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
