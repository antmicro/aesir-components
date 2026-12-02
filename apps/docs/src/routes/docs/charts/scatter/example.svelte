<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { size: 12, latency: 34 },
    { size: 28, latency: 41 },
    { size: 45, latency: 52 },
    { size: 64, latency: 58 },
    { size: 90, latency: 71 },
    { size: 120, latency: 86 },
    { size: 150, latency: 94 },
    { size: 185, latency: 118 },
    { size: 220, latency: 131 },
    { size: 260, latency: 152 }
  ];
</script>

<AesirChart type="scatter" label="Latency by response size" unit="ms" x="size" y="latency" {data} />
