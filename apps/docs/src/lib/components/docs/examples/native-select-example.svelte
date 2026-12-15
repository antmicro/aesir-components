<script>
  import { AesirNativeSelect } from '@aesir/svelte';
</script>

<AesirNativeSelect
  label="Deployment region"
  options={[
    {
      label: 'Europe',
      options: [
        { value: 'pl', label: 'Poland' },
        { value: 'de', label: 'Germany' }
      ]
    },
    { label: 'Americas', options: [{ label: 'Canada', value: 'ca' }] }
  ]}
/>
