<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { year: 2016, fruit: 'apples', value: 820 },
    { year: 2016, fruit: 'bananas', value: 560 },
    { year: 2016, fruit: 'cherries', value: 720 },
    { year: 2016, fruit: 'grapes', value: 400 },
    { year: 2017, fruit: 'apples', value: 820 },
    { year: 2017, fruit: 'bananas', value: 1000 },
    { year: 2017, fruit: 'cherries', value: 640 },
    { year: 2017, fruit: 'grapes', value: 400 },
    { year: 2018, fruit: 'apples', value: 1600 },
    { year: 2018, fruit: 'bananas', value: 1440 },
    { year: 2018, fruit: 'cherries', value: 960 },
    { year: 2018, fruit: 'grapes', value: 400 },
    { year: 2019, fruit: 'apples', value: 3840 },
    { year: 2019, fruit: 'bananas', value: 1920 },
    { year: 2019, fruit: 'cherries', value: 960 },
    { year: 2019, fruit: 'grapes', value: 400 }
  ];

  const series = [
    { key: 'apples', label: 'Apples' },
    { key: 'bananas', label: 'Bananas' },
    { key: 'cherries', label: 'Cherries' },
    { key: 'grapes', label: 'Grapes' }
  ];
</script>

<AesirChart type="line" label="Fruit sold" x="year" y="value" seriesKey="fruit" {data} {series} />
