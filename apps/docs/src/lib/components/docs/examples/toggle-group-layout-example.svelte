<script>
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <AesirToggleGroup orientation="horizontal" spacing={0} variant="outline" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup orientation="vertical" variant="default" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
