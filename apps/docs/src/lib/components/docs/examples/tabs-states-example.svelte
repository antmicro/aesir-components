<script>
  import { AesirTabs } from '@aesir/svelte';

  const tabs = [
    { value: 'activity', label: 'Activity', content: 'No recent changes.' },
    { value: 'deployments', label: 'Deployments', content: 'Release 2.4 is live.' }
  ];
</script>

<div class="example-stack">
  <AesirTabs items={tabs} activationMode="automatic" label="Automatic activation" />
  <AesirTabs items={tabs} activationMode="manual" loop={false} label="Manual activation" />
  <AesirTabs items={tabs} disabled label="Disabled tabs" />
</div>

<style>
  .example-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-xl));
    gap: var(--ds-spacing-3);
  }
</style>
