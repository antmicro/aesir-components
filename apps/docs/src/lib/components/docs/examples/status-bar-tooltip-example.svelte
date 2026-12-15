<script>
  import { AesirStatusBar } from '@aesir/svelte';

  const items = Array.from({ length: 90 }, (_, index) => {
    const daysAgo = 89 - index;
    return {
      label: daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo} days ago`,
      status: daysAgo === 8 || daysAgo === 24 ? 'degraded' : 'operational'
    };
  });
</script>

<AesirStatusBar label="Build API" {items} tooltipPlacement="bottom" />
