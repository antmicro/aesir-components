<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { device: 'desktop', visitors: 5120 },
    { device: 'mobile', visitors: 3640 },
    { device: 'tablet', visitors: 860 }
  ];

  const series = [
    { key: 'desktop', label: 'Desktop', color: 'var(--ds-chart-1)' },
    { key: 'mobile', label: 'Mobile', color: 'var(--ds-chart-3)' },
    { key: 'tablet', label: 'Tablet', color: 'var(--ds-chart-4)' }
  ];
</script>

<AesirChart type="pie" label="Visitors by device" x="device" y="visitors" arcRange={[-90, 90]} {data} {series} />
