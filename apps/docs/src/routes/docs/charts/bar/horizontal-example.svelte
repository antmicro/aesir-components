<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { source: 'Search', visitors: 5240 },
    { source: 'Direct', visitors: 3810 },
    { source: 'Social', visitors: 2160 },
    { source: 'Email', visitors: 1470 },
    { source: 'Referral', visitors: 920 }
  ];
</script>

<AesirChart type="bar" label="Visitors by source" x="source" y="visitors" orientation="horizontal" yMin={0} yMax={6000} {data} />
