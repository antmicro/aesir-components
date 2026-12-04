<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { pipeline: '#6172', flips: 3, details: 'Pipeline #6172 · 12 attempts' },
    { pipeline: '#6174', flips: 1, details: 'Pipeline #6174 · 9 attempts' },
    { pipeline: '#6175', flips: 4, details: 'Pipeline #6175 · 15 attempts' },
    { pipeline: '#6179', flips: 0, details: 'Pipeline #6179 · 8 attempts' },
    { pipeline: '#6181', flips: 2, details: 'Pipeline #6181 · 11 attempts' },
    { pipeline: '#6182', flips: 5, details: 'Pipeline #6182 · 17 attempts' }
  ];
</script>

<AesirChart type="bar" label="Flips" x="pipeline" y="flips" tooltipLabel="details" {data} />
