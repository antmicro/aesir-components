<script>
  import { AesirButton, AesirTooltip } from '@aesir/svelte';
</script>

<AesirTooltip content="Includes deployment checks." disabled>{#snippet trigger(props)}<AesirButton variant="outline" {...props}>Build status</AesirButton>{/snippet}</AesirTooltip>
