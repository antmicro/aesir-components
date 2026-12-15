<script>
  import { AesirAnnotation } from '@aesir/svelte';

  let title = $state('Send draft');
  let reviewing = $state(true);
</script>

<p>Release action: {title}</p>
{#if reviewing}
  <AesirAnnotation
    kind="suggestion"
    author={{ name: 'Jane Smith' }}
    diff={[
      { type: 'del', text: 'Send' },
      { type: 'ins', text: 'Publish' }
    ]}
    onaccept={() => {
      title = 'Publish draft';
      reviewing = false;
    }}
    onreject={() => (reviewing = false)}
  />
{/if}
