<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { month: 'Jan', desktop: 148, mobile: 92 },
    { month: 'Feb', desktop: 216, mobile: 126 },
    { month: 'Mar', desktop: 185, mobile: 104 },
    { month: 'Apr', desktop: 268, mobile: 158 },
    { month: 'May', desktop: 230, mobile: 143 },
    { month: 'Jun', desktop: 310, mobile: 186 }
  ];

  const series = [
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' }
  ];
</script>

<AesirChart type="area" label="Share of visitors" x="month" curve="monotone" seriesLayout="stackExpand" {data} {series} />
