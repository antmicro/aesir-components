<script>
  import { AesirDateField, AesirTimeField } from '@aesir/svelte';
</script>

<AesirDateField label="Visit date" locale="en-GB" value="2027-03-15" min="2027-03-01" max="2027-03-31" />
<AesirTimeField label="Arrival" value="09:30" min="09:00" max="17:00" />
