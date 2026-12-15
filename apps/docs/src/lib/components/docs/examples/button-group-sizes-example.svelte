<script>
  import { AesirButton, AesirButtonGroup } from '@aesir/svelte';
</script>

<div class="examples">
  <AesirButtonGroup aria-label="sm navigation" size="sm">
    <AesirButton variant="outline">Previous</AesirButton>
    <AesirButton variant="outline">Next</AesirButton>
  </AesirButtonGroup>
  <AesirButtonGroup aria-label="default navigation" size="default">
    <AesirButton variant="outline">Previous</AesirButton>
    <AesirButton variant="outline">Next</AesirButton>
  </AesirButtonGroup>
  <AesirButtonGroup aria-label="lg navigation" size="lg">
    <AesirButton variant="outline">Previous</AesirButton>
    <AesirButton variant="outline">Next</AesirButton>
  </AesirButtonGroup>
</div>

<style>
  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
