<script>
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<AesirToggleGroup label="Review scope" value="open">
  <AesirToggleGroupItem value="open">Open</AesirToggleGroupItem>
  <AesirToggleGroupItem value="archived" disabled>Archived</AesirToggleGroupItem>
</AesirToggleGroup>
