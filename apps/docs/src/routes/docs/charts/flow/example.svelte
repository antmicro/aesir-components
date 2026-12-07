<script>
  import { AesirChart } from '@aesir/svelte';

  const weeks = {
    W1: ['open', 'open', 'open', 'open', 'open', 'open'],
    W2: ['open', 'review', 'review', 'open', 'open', 'review'],
    W3: ['review', 'done', 'review', 'open', 'review', 'done'],
    W4: ['done', 'done', 'done', 'review', 'done', 'done']
  };
  const data = Object.entries(weeks).flatMap(([week, states]) => states.map((series, index) => ({ label: week, series, id: 'Ticket ' + (index + 1) })));
  const series = [
    { key: 'open', label: 'Open' },
    { key: 'review', label: 'In review' },
    { key: 'done', label: 'Done', below: true }
  ];
</script>

<AesirChart type="flow" label="Tickets" {data} {series} />
