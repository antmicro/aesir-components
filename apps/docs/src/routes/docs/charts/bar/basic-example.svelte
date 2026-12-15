<script>
  import { AesirChart } from '@aesir/svelte';
</script>

<AesirChart
  type="bar"
  label="Builds"
  x="day"
  y="count"
  data={[
    { day: 'Mon', count: 8 },
    { day: 'Tue', count: 12 }
  ]}
/>
