<script>
  import { AesirTabs } from '@aesir/svelte';

  const tabs = [
    { value: 'activity', label: 'Activity', content: 'No recent changes.' },
    { value: 'deployments', label: 'Deployments', content: 'Release 2.4 is live.' }
  ];
</script>

<AesirTabs items={tabs} label="Workspace views" />
