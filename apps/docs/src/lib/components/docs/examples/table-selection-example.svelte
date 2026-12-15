<script>
  import { AesirTable } from '@aesir/svelte';
</script>

<AesirTable
  selectable
  rowKey="id"
  layout="fixed"
  caption="Select services"
  columns={[{ key: 'service', label: 'Service' }]}
  rows={[
    { id: 'api', service: 'Build API' },
    { id: 'web', service: 'Web console' }
  ]}
/>
