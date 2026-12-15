<script>
  import { AesirNativeSelect } from '@aesir/svelte';
</script>

<AesirNativeSelect
  label="Deployment region"
  options={[
    { value: 'pl', label: 'Poland' },
    { value: 'de', label: 'Germany' }
  ]}
/>
