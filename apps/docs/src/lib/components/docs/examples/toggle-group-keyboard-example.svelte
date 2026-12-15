<script>
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<AesirToggleGroup loop={false} label="Text formatting">
  <AesirToggleGroupItem value="bold">Bold</AesirToggleGroupItem>
  <AesirToggleGroupItem value="italic">Italic</AesirToggleGroupItem>
</AesirToggleGroup>
