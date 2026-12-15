<script>
  import { AesirButton, AesirButtonGroup, AesirDropdown, AesirIcon } from '@aesir/svelte';
  let target = $state('Staging');
  let deployed = $state('');
  const items = [
    { label: 'Staging', value: 'staging' },
    { label: 'Production', value: 'production' }
  ];
</script>

<AesirDropdown openOnHover hoverFromTrigger={false} {items} onselect={(item) => (target = item.label)}>
  {#snippet trigger(props)}
    <AesirButtonGroup aria-label="Deployment">
      <AesirButton onclick={() => (deployed = target)}>Deploy to {target}</AesirButton>
      <AesirButton {...props} aria-label="Choose target" size="icon">
        <AesirIcon name="chevron-down" />
      </AesirButton>
    </AesirButtonGroup>
  {/snippet}
</AesirDropdown>
{#if deployed}<p role="status">Deployed to {deployed}</p>{/if}
