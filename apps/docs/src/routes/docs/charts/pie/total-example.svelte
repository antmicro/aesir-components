<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { plan: 'Enterprise', revenue: 7400 },
    { plan: 'Team', revenue: 3150 },
    { plan: 'Starter', revenue: 1850 }
  ];

  const currency = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
</script>

<AesirChart type="pie" label="Revenue by plan" x="plan" y="revenue" formatValue={(value) => currency.format(value)} {data} />
