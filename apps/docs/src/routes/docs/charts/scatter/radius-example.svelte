<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { endpoint: '/health', size: 2, latency: 18, requests: 950 },
    { endpoint: '/users', size: 36, latency: 54, requests: 420 },
    { endpoint: '/orders', size: 84, latency: 77, requests: 610 },
    { endpoint: '/search', size: 120, latency: 142, requests: 280 },
    { endpoint: '/reports', size: 260, latency: 196, requests: 45 },
    { endpoint: '/catalog', size: 180, latency: 98, requests: 760 }
  ];
</script>

<AesirChart type="scatter" label="Latency by response size" unit="ms" x="size" y="latency" radiusKey="requests" radiusRange={[4, 16]} {data} />
