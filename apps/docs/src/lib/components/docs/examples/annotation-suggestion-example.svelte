<script>
  import { AesirAnnotation } from '@aesir/svelte';
</script>

<AesirAnnotation
  kind="suggestion"
  author={{ name: 'Jane Smith', fallback: 'JS' }}
  diff={[
    { type: 'del', text: 'Send' },
    { type: 'ins', text: 'Publish' }
  ]}
/>
