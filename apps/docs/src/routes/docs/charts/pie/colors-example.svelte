<script>
  import { AesirChart, chartColors } from '@aesir/svelte';

  const data = [
    { country: 'Germany', visitors: 1840 },
    { country: 'France', visitors: 1520 },
    { country: 'Spain', visitors: 1210 },
    { country: 'Italy', visitors: 1080 },
    { country: 'Poland', visitors: 940 },
    { country: 'Netherlands', visitors: 780 },
    { country: 'Sweden', visitors: 620 },
    { country: 'Norway', visitors: 510 },
    { country: 'Denmark', visitors: 430 },
    { country: 'Finland', visitors: 360 }
  ];

  const colors = [...chartColors, 'var(--ds-emphasis-green)', 'var(--ds-emphasis-red)'];
</script>

<AesirChart type="pie" label="Visitors by country" x="country" y="visitors" {colors} {data} />
