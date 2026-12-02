<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { month: 'Jan', visitors: 148 },
    { month: 'Feb', visitors: 216 },
    { month: 'Mar', visitors: 185 },
    { month: 'Apr', visitors: 268 },
    { month: 'May', visitors: 230 },
    { month: 'Jun', visitors: 310 }
  ];
</script>

<AesirChart type="line" label="Visitors" x="month" y="visitors" dots {data} />
