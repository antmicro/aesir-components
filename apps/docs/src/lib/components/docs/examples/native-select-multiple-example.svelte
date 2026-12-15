<script>
  import { AesirNativeSelect } from '@aesir/svelte';
  const regions = [
    { label: 'Poland', value: 'PL' },
    { label: 'Germany', value: 'DE' },
    { label: 'Canada', value: 'CA' }
  ];
  let values = $state(['PL', 'CA']);
</script>

<AesirNativeSelect label="Visible regions" options={regions} multiple bind:values />
<output>{values.join(', ')}</output>
