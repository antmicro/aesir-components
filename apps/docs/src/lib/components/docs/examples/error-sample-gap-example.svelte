<script>
  import { AesirChart } from '@aesir/svelte';

  const start = Date.UTC(2026, 8, 1, 10);
  const data = [2, 0, 3, null, 2, 1, 0].map((value, minute) => ({ timestamp: start + minute * 60_000, value }));
</script>

<div style="width: 100%">
  <AesirChart type="line" label="Errors per minute" {data} timeZone="UTC" dots />
</div>
