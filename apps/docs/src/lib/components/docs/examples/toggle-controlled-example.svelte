<script>
  import { AesirToggle } from '@aesir/svelte';

  let pressed = $state(false);
</script>

<AesirToggle controlled {pressed} onpressedchange={(value) => (pressed = value)}>Show grid</AesirToggle>
