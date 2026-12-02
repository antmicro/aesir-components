<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { month: 'Jan', visitors: 240 },
    { month: 'Feb', visitors: 342 },
    { month: 'Mar', visitors: 289 },
    { month: 'Apr', visitors: 426 },
    { month: 'May', visitors: 373 },
    { month: 'Jun', visitors: 496 }
  ];
</script>

<AesirChart type="sparkline" label="Visitors" x="month" y="visitors" {data} />
