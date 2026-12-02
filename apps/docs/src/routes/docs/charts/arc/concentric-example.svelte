<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { stage: 'Implemented', progress: 78 },
    { stage: 'Reviewed', progress: 56 },
    { stage: 'Approved', progress: 36 }
  ];
</script>

<AesirChart type="arc" label="Release progress" unit="%" x="stage" y="progress" {data} />
