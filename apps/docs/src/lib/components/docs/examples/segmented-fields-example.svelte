<script>
  import { AesirDateRangeField, AesirTimeRangeField } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirDateRangeField label="Visit dates" name="visit" value={{ start: '2027-03-15', end: '2027-03-17' }} required />
  <AesirTimeRangeField label="Office hours" name="office" value={{ start: '09:00', end: '17:00' }} readonly />
  <AesirTimeRangeField label="Overtime" disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
