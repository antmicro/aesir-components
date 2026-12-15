<script>
  import { AesirSelect } from '@aesir/svelte';

  const owners = [
    { value: 'elena', label: 'Elena Gomez' },
    { value: 'morgan', label: 'Morgan Hall' }
  ];
</script>

<AesirSelect label="Owner" options={owners} />
