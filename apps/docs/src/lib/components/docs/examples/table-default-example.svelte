<script>
  import { AesirTable } from '@aesir/svelte';
</script>

<AesirTable
  caption="Services"
  columns={[{ key: 'service', label: 'Service' }]}
  rows={[
    { id: 'api', service: 'Build API' },
    { id: 'web', service: 'Web console' }
  ]}
/>
