<script>
  import { AesirIcon, AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<div class="examples-stack">
  <AesirToggleGroup size="sm" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup size="default" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup size="lg" label="Text formatting">
    <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup size="icon-sm" label="Text formatting">
    <AesirToggleGroupItem value="bold" aria-label="Bold"><AesirIcon name="bold" /></AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic" aria-label="Italic"><AesirIcon name="italic" /></AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup size="icon" label="Text formatting">
    <AesirToggleGroupItem value="bold" aria-label="Bold"><AesirIcon name="bold" /></AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic" aria-label="Italic"><AesirIcon name="italic" /></AesirToggleGroupItem>
  </AesirToggleGroup>
  <AesirToggleGroup size="icon-lg" label="Text formatting">
    <AesirToggleGroupItem value="bold" aria-label="Bold"><AesirIcon name="bold" /></AesirToggleGroupItem>
    <AesirToggleGroupItem value="italic" aria-label="Italic"><AesirIcon name="italic" /></AesirToggleGroupItem>
  </AesirToggleGroup>
</div>

<style>
  .examples-stack {
    display: grid;
    width: min(100%, var(--ds-sizing-md));
    gap: var(--ds-spacing-3);
  }
</style>
