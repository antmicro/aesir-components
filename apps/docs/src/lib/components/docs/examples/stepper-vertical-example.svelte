<script>
  import { AesirStepper } from '@aesir/svelte';
</script>

<AesirStepper
  items={[
    { value: 'details', label: 'Details' },
    { value: 'members', label: 'Members' },
    { value: 'review', label: 'Review' }
  ]}
  orientation="vertical"
  showStatus={false}
/>
