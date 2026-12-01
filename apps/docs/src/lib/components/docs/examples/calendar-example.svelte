<script>
  import { AesirCalendar } from '@aesir/svelte';

  let value = $state({ start: '2026-09-10', end: '2026-09-15' });
</script>

<div style="width: min(100%, 20rem)">
  <AesirCalendar mode="range" label="Availability dates" bind:value />
</div>
