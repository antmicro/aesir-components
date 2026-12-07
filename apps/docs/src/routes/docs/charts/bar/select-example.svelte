<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { month: 'Jan', visitors: 148 },
    { month: 'Feb', visitors: 216 },
    { month: 'Mar', visitors: 185 },
    { month: 'Apr', visitors: 268 }
  ];
  let selected = $state('none');
</script>

<AesirChart type="bar" label="Visitors" x="month" y="visitors" {data} onselect={({ x }) => (selected = x)} />
<p>Selected: {selected}</p>
