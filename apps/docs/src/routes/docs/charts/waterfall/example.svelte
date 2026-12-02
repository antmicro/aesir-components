<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { item: 'Opening', amount: 39 },
    { item: 'Sales', amount: 26 },
    { item: 'Refunds', amount: -11 },
    { item: 'Services', amount: 21 },
    { item: 'Costs', amount: -16 }
  ];
</script>

<AesirChart type="waterfall" label="Revenue bridge" unit="k" x="item" y="amount" {data} />
