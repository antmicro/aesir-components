<script>
  import { AesirTable } from '@aesir/svelte';

  let rows = $state([
    { id: 'web', service: 'Web console' },
    { id: 'api', service: 'Build API' }
  ]);

  function sort({ direction }) {
    rows = rows.toSorted((a, b) => (direction === 'ascending' ? a.service.localeCompare(b.service) : b.service.localeCompare(a.service)));
  }
</script>

<AesirTable columns={[{ key: 'service', label: 'Service', sortable: true }]} {rows} sortKey="service" sortDirection="descending" onsortchange={sort} caption="Services by name" />
