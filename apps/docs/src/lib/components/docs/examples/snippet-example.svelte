<script>
  import { AesirSnippet, AesirTabs } from '@aesir/svelte';
  const packageCommands = { npm: 'npm install @aesir/svelte', pnpm: 'pnpm add @aesir/svelte' };
  let packageManager = $state('npm');
</script>

<div class="package-example">
  <AesirTabs
    size="sm"
    bind:value={packageManager}
    items={[
      { value: 'npm', label: 'npm' },
      { value: 'pnpm', label: 'pnpm' }
    ]}
    label="Package manager"
  />
  <AesirSnippet text={packageCommands[packageManager]} prompt label="Copy install command" />
</div>

<style>
  .package-example {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ds-spacing-2);
  }
</style>
