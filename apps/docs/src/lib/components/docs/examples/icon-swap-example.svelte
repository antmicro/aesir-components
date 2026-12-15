<script>
  import { AesirToggle, AesirIconSwap } from '@aesir/svelte';

  let saved = $state(false);
</script>

<AesirToggle variant="outline" bind:pressed={saved}>
  <AesirIconSwap name="star" activeName="check" active={saved} />
  Bookmark project
</AesirToggle>
