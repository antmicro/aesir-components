<script>
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
</script>

<AesirToggleGroup label="Review scope" value="assigned">
  <AesirToggleGroupItem value="assigned" variant="default">Assigned to me</AesirToggleGroupItem>
  <AesirToggleGroupItem value="all" variant="outline">All reviews</AesirToggleGroupItem>
</AesirToggleGroup>
