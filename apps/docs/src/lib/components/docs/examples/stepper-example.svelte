<script>
  import { AesirButton, AesirStepper } from '@aesir/svelte';
  const items = [
    { value: 'details', label: 'Details' },
    { value: 'members', label: 'Members' },
    { value: 'review', label: 'Review' }
  ];
  let value = $state('details');
  function next() {
    value = value === 'details' ? 'members' : 'review';
  }
</script>

<AesirStepper {items} bind:value linear label="Release review" />
<AesirButton onclick={next} disabled={value === 'review'}>Continue</AesirButton>
