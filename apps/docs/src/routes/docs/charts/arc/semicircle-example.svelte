<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [{ stage: 'Completed', progress: 72 }];
</script>

<AesirChart type="arc" label="Release progress" unit="%" x="stage" y="progress" arcRange={[-90, 90]} {data} />
