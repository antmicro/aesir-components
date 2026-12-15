<script>
  import { AesirSegmentedField } from '@aesir/svelte';
</script>

<div class="fields">
  <AesirSegmentedField kind="date" label="Meeting date" value="2027-03-15" />
  <AesirSegmentedField kind="time" label="Start time" value="09:30" />
</div>

<style>
  .fields {
    display: grid;
    width: min(100%, var(--ds-sizing-sm));
    gap: var(--ds-spacing-4);
  }
</style>
