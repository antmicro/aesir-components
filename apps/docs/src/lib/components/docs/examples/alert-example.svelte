<script>
  import { AesirAlert } from '@aesir/svelte';
</script>

<div class="example-stack">
  <AesirAlert variant="default" title="Maintenance scheduled" />
  <AesirAlert variant="info" title="A new version is available" />
  <AesirAlert variant="success" title="Backup complete" />
  <AesirAlert variant="warning" title="Disk space is low" />
  <AesirAlert variant="destructive" role="alert" title="Upload failed" />
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
