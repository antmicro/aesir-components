<script>
  import { AesirFooter } from '@aesir/svelte';
  const columns = [{ label: 'Resources', links: [{ label: 'Documentation', href: '/docs/' }] }];
</script>

<div class="examples-stack">
  <AesirFooter variant="columns" brand="Workbench" copyright="© Workbench" {columns} />
  <AesirFooter variant="compact" brand="Workbench" copyright="© Workbench" {columns} />
  <AesirFooter variant="minimal" brand="Workbench" copyright="© Workbench" />
</div>

<style>
  .examples-stack {
    display: grid;
    width: 100%;
    gap: var(--ds-spacing-3);
  }
</style>
