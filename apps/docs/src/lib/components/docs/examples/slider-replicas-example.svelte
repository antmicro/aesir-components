<script>
  import { AesirSlider } from '@aesir/svelte';
  let replicas = $state(4);
</script>

<AesirSlider label="Replicas" min={1} max={10} bind:value={replicas} />
<output>{replicas * 8} GB total</output>
