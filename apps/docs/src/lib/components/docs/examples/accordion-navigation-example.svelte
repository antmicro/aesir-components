<script>
  import { AesirAccordion } from '@aesir/svelte';

  const items = [
    { value: 'tests', title: 'Unit tests', content: '32 tests passed.' },
    { value: 'lint', title: 'Lint', content: 'No warnings.' }
  ];
</script>

<AesirAccordion value="tests" collapsible={false} loop={false} {items} />
