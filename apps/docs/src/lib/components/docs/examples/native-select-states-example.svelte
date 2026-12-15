<script>
  import { AesirNativeSelect } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirNativeSelect
    label="Backup region"
    optional
    options={[
      { value: 'pl', label: 'Poland' },
      { value: 'de', label: 'Germany' }
    ]}
    placeholder="Choose a region"
  />
  <AesirNativeSelect
    label="Primary region"
    required
    options={[
      { value: 'pl', label: 'Poland' },
      { value: 'de', label: 'Germany' }
    ]}
    placeholder="Choose a region"
  />
  <AesirNativeSelect
    label="Managed region"
    value="pl"
    disabled
    options={[
      { value: 'pl', label: 'Poland' },
      { value: 'de', label: 'Germany' }
    ]}
  />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
