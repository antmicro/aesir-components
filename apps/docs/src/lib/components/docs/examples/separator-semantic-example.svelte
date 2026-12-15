<script>
  import { AesirSeparator } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <p>Project settings</p>
  <AesirSeparator decorative={false} />
  <p>Account settings</p>
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
