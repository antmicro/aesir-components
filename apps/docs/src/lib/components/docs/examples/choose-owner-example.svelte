<script>
  import { AesirSelect } from '@aesir/svelte';

  const options = [
    { value: 'alex', label: 'Alex Morgan' },
    { value: 'sam', label: 'Sam Rivera' },
    { value: 'lee', label: 'Lee Chen (unavailable)', disabled: true }
  ];
  let owner = $state('');
</script>

<div style="width: min(100%, 20rem)">
  <AesirSelect label="Incident owner" placeholder="Choose a responder" bind:value={owner} {options} />
</div>
