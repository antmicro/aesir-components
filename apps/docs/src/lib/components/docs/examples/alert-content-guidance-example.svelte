<script>
  import { AesirAlert } from '@aesir/svelte';
</script>

<div class="example-stack">
  <section>
    <p>Do</p>
    <AesirAlert variant="destructive" title="Report could not upload" description="Reconnect and retry the upload." />
  </section>
  <section>
    <p>Don't</p>
    <AesirAlert variant="destructive" title="Something went wrong" />
  </section>
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
