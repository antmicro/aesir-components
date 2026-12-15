<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { label: 'Opening', value: 30 },
    { label: 'Revenue', value: 20 },
    { label: 'Costs', value: -8 }
  ];
</script>

<AesirChart type="waterfall" label="Balance, thousands of euros" {data} annotations={[{ y: 45, label: 'Target' }]} />
