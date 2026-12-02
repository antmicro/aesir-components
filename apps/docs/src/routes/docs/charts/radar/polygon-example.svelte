<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { source: 'Search', desktop: 70, mobile: 58 },
    { source: 'Direct', desktop: 91, mobile: 66 },
    { source: 'Social', desktop: 56, mobile: 79 },
    { source: 'Email', desktop: 86, mobile: 61 },
    { source: 'Referral', desktop: 64, mobile: 72 },
    { source: 'Partners', desktop: 78, mobile: 48 }
  ];

  const series = [
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' }
  ];
</script>

<AesirChart type="radar" label="Engagement score" x="source" yMin={0} yMax={100} radarGrid="polygon" {data} {series} />
