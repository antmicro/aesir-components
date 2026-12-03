<script>
  import { AesirChart } from '@aesir/svelte';

  const hour = 3_600_000;
  const start = 1767254400000;
  const data = [
    { timestamp: 1767254400000, value: 38 },
    { timestamp: 1767258000000, value: 42 },
    { timestamp: 1767261600000, value: 47 },
    { timestamp: 1767265200000, value: 55 },
    { timestamp: 1767268800000, value: 61 },
    { timestamp: 1767272400000, value: 58 },
    { timestamp: 1767276000000, value: 72 },
    { timestamp: 1767279600000, value: 86 },
    { timestamp: 1767283200000, value: 93 },
    { timestamp: 1767286800000, value: 81 },
    { timestamp: 1767290400000, value: 64 },
    { timestamp: 1767294000000, value: 52 },
    { timestamp: 1767297600000, value: 46 }
  ];
  const annotations = [
    { y: 90, label: 'Limit', color: 'var(--ds-chart-negative)' },
    { x: [start + 2 * hour, start + 4 * hour], label: 'Maintenance' },
    { x: start + 9 * hour, label: 'Deploy' }
  ];
</script>

<AesirChart type="line" label="CPU usage" unit="%" yMin={0} yMax={100} {annotations} {data} />
