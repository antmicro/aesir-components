<script>
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <AesirToggleGroup type="single" required value="italic" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup type="multiple" value={['bold', 'italic']} label="Text formatting">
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
