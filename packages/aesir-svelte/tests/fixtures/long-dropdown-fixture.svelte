<script lang="ts">
  import AesirButton from '../../src/components/aesir-button/aesir-button.svelte';
  import AesirDropdown from '../../src/components/aesir-dropdown/aesir-dropdown.svelte';

  const items = Array.from({ length: 30 }, (_, index) => ({ label: `Metric ${index + 1}`, value: `metric-${index + 1}` }));
</script>

<AesirDropdown {items} label="Metric" align="start">
  {#snippet trigger(props)}
    <AesirButton {...props}>Metric</AesirButton>
  {/snippet}
</AesirDropdown>
