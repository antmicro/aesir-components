<script>
  import { AesirChart } from '@aesir/svelte';

  const data = [
    { stage: 'Completed', progress: 78 },
    { stage: 'Reviewed', progress: 56 },
    { stage: 'Approved', progress: 36 }
  ];
</script>

<AesirChart type="arc" title="Project progress" description="Current quarter" unit="%" x="stage" y="progress" {data} />
