<script>
  import { AesirSegmentedField } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirSegmentedField kind="time" label="Start time" required />
  <AesirSegmentedField kind="time" label="Check-in time" value="09:00" readonly />
  <AesirSegmentedField kind="time" label="Rescheduled time" disabled />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
