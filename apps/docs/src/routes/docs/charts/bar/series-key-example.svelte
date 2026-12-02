<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { quarter: 'Q1', region: 'europe', revenue: 84 },
    { quarter: 'Q1', region: 'americas', revenue: 102 },
    { quarter: 'Q1', region: 'americas', revenue: 18 },
    { quarter: 'Q2', region: 'europe', revenue: 96 },
    { quarter: 'Q2', region: 'americas', revenue: 131 },
    { quarter: 'Q3', region: 'europe', revenue: 88 },
    { quarter: 'Q3', region: 'europe', revenue: 23 },
    { quarter: 'Q3', region: 'americas', revenue: 126 },
    { quarter: 'Q4', region: 'europe', revenue: 142 },
    { quarter: 'Q4', region: 'americas', revenue: 158 }
  ];

  const series = [
    { key: 'europe', label: 'Europe' },
    { key: 'americas', label: 'Americas' }
  ];
</script>

<AesirChart type="bar" label="Revenue" unit="k" x="quarter" y="revenue" seriesKey="region" {data} {series} />
