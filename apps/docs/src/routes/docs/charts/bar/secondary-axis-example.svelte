<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { week: 'W37', pipelines: 34, rate: 100 },
    { week: 'W38', pipelines: 32, rate: 100 },
    { week: 'W39', pipelines: 39, rate: 91.3 },
    { week: 'W40', pipelines: 32, rate: 73.5 },
    { week: 'W41', pipelines: 39, rate: 79.4 },
    { week: 'W42', pipelines: 23, rate: 45.9 }
  ];
  const series = [
    { key: 'pipelines', label: 'Pipelines' },
    { key: 'rate', label: 'Failure rate (%)', axis: 'secondary', color: 'var(--ds-chart-negative)' }
  ];
</script>

<AesirChart type="bar" label="Pipelines" x="week" {data} {series} />
