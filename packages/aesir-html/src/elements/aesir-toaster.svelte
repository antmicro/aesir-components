<svelte:options
  customElement={{
    tag: 'aesir-toaster',
    props: { coloredStates: { type: 'Boolean', attribute: 'colored-states' }, dismissAllThreshold: { type: 'Number', attribute: 'dismiss-all-threshold' } }
  }}
/>

<script>
  import { AesirToaster } from '@aesir/svelte/components/aesir-toast';

  let { coloredStates = false, dismissAllThreshold } = $props();
</script>

<AesirToaster {coloredStates} dismissAllThreshold={dismissAllThreshold ?? undefined} />
