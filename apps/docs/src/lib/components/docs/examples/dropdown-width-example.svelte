<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  const items = [
    { label: 'Documentation', value: 'docs' },
    { label: 'Infrastructure', value: 'infra' }
  ];
</script>

<div class="examples">
  <AesirDropdown matchTriggerWidth {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>Choose project</AesirButton>{/snippet}</AesirDropdown>
  <AesirDropdown matchViewportWidth mobileLayout="full" {items}>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>All projects</AesirButton>{/snippet}</AesirDropdown>
</div>

<style>
  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
