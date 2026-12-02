<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { month: 'Jan', profit: 42 },
    { month: 'Feb', profit: -18 },
    { month: 'Mar', profit: 27 },
    { month: 'Apr', profit: -9 },
    { month: 'May', profit: 56 },
    { month: 'Jun', profit: 33 }
  ];
</script>

<AesirChart type="bar" label="Profit" unit="k" x="month" y="profit" {data} />
