<script>
  import { AesirButton, AesirChart } from '@aesir/svelte';
  import { onDestroy } from 'svelte';

  const step = 60_000;
  const windowSize = 11 * step;
  let data = $state.raw([32, 38, 45, 54, 51, 41, 34, 39, 49, 56, 49, 43].map((value, index) => ({ timestamp: 1767268800000 + index * step, value })));
  const to = $derived(data.at(-1).timestamp);
  let timer = $state();

  function toggleUpdates() {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
      return;
    }

    timer = setInterval(() => {
      const last = data.at(-1);
      const value = Math.max(20, Math.min(80, last.value + Math.round((Math.random() - 0.5) * 24)));
      // Retain one sample to the left of the window while it slides out.
      data = [...data.slice(-12), { timestamp: last.timestamp + step, value }];
    }, 1000);
  }

  onDestroy(() => clearInterval(timer));
</script>

<div class="live-chart">
  <div><AesirButton variant="outline" onclick={toggleUpdates}>{timer !== undefined ? 'Pause' : 'Start updates'}</AesirButton></div>
  <AesirChart label="CPU usage" unit="%" yMin={0} yMax={100} {data} from={to - windowSize} {to} animateWindow />
</div>

<style>
  .live-chart {
    display: grid;
    gap: var(--ds-spacing-3);
  }
</style>
