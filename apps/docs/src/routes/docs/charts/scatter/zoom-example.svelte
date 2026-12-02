<script>
  import { AesirChart } from '@aesir/svelte';

  const data = Array.from({ length: 400 }, (_, index) => {
    const noise = (seed) => Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
    const method = index % 3 ? 'GET' : 'POST';
    const size = Math.round(noise(index + 1) * 500);
    return { method, size, latency: Math.round(30 + size * (method === 'GET' ? 0.3 : 0.5) + (noise(index + 1000) - 0.5) * 90) };
  });
</script>

<AesirChart type="scatter" label="Latency by response size" unit="ms" x="size" y="latency" seriesKey="method" zoom {data} />
