<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  const items = [
    { label: 'Documentation', value: 'docs' },
    { label: 'Infrastructure', value: 'infra' }
  ];
  let project = $state('');
</script>

<AesirDropdown {items} error={!project} onselect={(item) => (project = item.label)}>
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>{project || 'Choose a project'}</AesirButton>{/snippet}
</AesirDropdown>
{#if !project}<p>Choose a project to continue.</p>{/if}
