<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { method: 'GET', size: 14, latency: 32 },
    { method: 'GET', size: 48, latency: 47 },
    { method: 'GET', size: 96, latency: 66 },
    { method: 'GET', size: 150, latency: 88 },
    { method: 'GET', size: 230, latency: 121 },
    { method: 'POST', size: 20, latency: 58 },
    { method: 'POST', size: 60, latency: 79 },
    { method: 'POST', size: 110, latency: 104 },
    { method: 'POST', size: 170, latency: 139 },
    { method: 'POST', size: 240, latency: 172 }
  ];
</script>

<AesirChart type="scatter" label="Latency by response size" unit="ms" x="size" y="latency" seriesKey="method" {data} />
