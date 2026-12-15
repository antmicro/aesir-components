<script>
  import { AesirButton, AesirTabs } from '@aesir/svelte';

  const tabs = [
    { value: 'activity', label: 'Activity', content: 'No recent changes.' },
    { value: 'deployments', label: 'Deployments', content: 'Release 2.4 is live.' }
  ];
  let view = $state('activity');
</script>

<div class="example-stack">
  <AesirTabs items={tabs} label="Workspace views" bind:value={view} />
  <AesirButton variant="outline" onclick={() => (view = 'deployments')}>Show deployments</AesirButton>
  <output>{view === 'activity' ? 'Activity selected' : 'Deployments selected'}</output>
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
