<script>
  import { AesirTabs } from '@aesir/svelte';

  const tabs = [
    { value: 'activity', label: 'Activity', content: 'No recent changes.' },
    { value: 'deployments', label: 'Deployments', content: 'Release 2.4 is live.' }
  ];
</script>

<div class="example-stack">
  <AesirTabs items={tabs} variant="default" label="Default tabs" />
  <AesirTabs items={tabs} variant="line" border label="Line tabs" />
  <AesirTabs items={tabs} variant="badge" label="Badge tabs" />
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
