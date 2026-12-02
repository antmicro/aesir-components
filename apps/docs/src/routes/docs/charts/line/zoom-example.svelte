<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { timestamp: 1767571200000, value: 182 },
    { timestamp: 1767657600000, value: 176 },
    { timestamp: 1767744000000, value: 190 },
    { timestamp: 1767830400000, value: 205 },
    { timestamp: 1767916800000, value: 198 },
    { timestamp: 1768003200000, value: 164 },
    { timestamp: 1768089600000, value: 158 },
    { timestamp: 1768176000000, value: 171 },
    { timestamp: 1768262400000, value: 186 },
    { timestamp: 1768348800000, value: 240 },
    { timestamp: 1768435200000, value: 212 },
    { timestamp: 1768521600000, value: 195 },
    { timestamp: 1768608000000, value: 168 },
    { timestamp: 1768694400000, value: 160 }
  ];
</script>

<AesirChart type="line" label="Response time" unit="ms" brush {data} />
