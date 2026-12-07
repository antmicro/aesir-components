<script>
  import { AesirChart } from '@aesir/svelte';

  const flips = [2, 0, 1, 3, 0, 0, 1, 2, 0, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const victims = [0, 1, 0, 1, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const data = flips.map((value, index) => ({ label: '#' + (6170 + index), flips: value, victims: victims[index] }));
  const series = [
    { key: 'flips', label: 'Flips' },
    { key: 'victims', label: 'Cascade victims' }
  ];
  const annotations = [{ x: ['#6181', '#6193'], label: '13 clean pipelines', color: 'var(--ds-chart-positive)' }];
</script>

<AesirChart type="sparkline" bars seriesLayout="stack" label="Flips" {data} {series} {annotations} />
