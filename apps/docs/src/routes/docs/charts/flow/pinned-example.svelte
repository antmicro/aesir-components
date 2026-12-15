<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { label: 'Mon', series: 'Open', id: 'Build 12' },
    { label: 'Tue', series: 'Done', id: 'Build 12' },
    { label: 'Mon', series: 'Open', id: 'Build 13' },
    { label: 'Tue', series: 'Open', id: 'Build 13' }
  ];
  let selected = $state('Build 12');
</script>

<AesirChart type="flow" label="Build status" {data} bind:selected />
<p>Pinned: {selected ?? 'None'}</p>
