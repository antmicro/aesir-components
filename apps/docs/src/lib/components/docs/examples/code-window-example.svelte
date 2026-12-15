<script>
  import { AesirCodeWindow, AesirIcon, AesirToggle } from '@aesir/svelte';
  let verbose = $state(false);
  const summary = 'Build passed';
  const fullLog = 'Dependencies installed\nSources compiled\nBuild passed';
</script>

<AesirCodeWindow filename="build.log" label="Build output" code={verbose ? fullLog : summary}>
  {#snippet fileIcon()}<AesirIcon name="file" />{/snippet}
  {#snippet controls()}<AesirToggle size="sm" bind:pressed={verbose}>Verbose output</AesirToggle>{/snippet}
</AesirCodeWindow>
