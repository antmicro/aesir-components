<script>
  import { AesirSelect } from '@aesir/svelte';

  const owners = [
    { value: 'elena', label: 'Elena Gomez' },
    { value: 'morgan', label: 'Morgan Hall' }
  ];
  let values = $state([]);
</script>

<AesirSelect label="Reviewers" options={owners} multiple bind:values />
<output>{values.length} selected</output>
