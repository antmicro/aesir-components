<svelte:options
  customElement={{
    tag: 'aesir-popover',
    props: {
      open: { type: 'Boolean', reflect: true },
      contentLabel: { attribute: 'content-label' },
      contentStyle: { attribute: 'content-style' },
      offset: { type: 'Number' },
      modal: { type: 'String' },
      openOnHover: { type: 'Boolean', attribute: 'open-on-hover' },
      openDelay: { type: 'Number', attribute: 'open-delay' },
      closeDelay: { type: 'Number', attribute: 'close-delay' }
    }
  }}
/>

<script>
  import { AesirPopover } from '@aesir/svelte/components/aesir-popover';
  import { connectSlottedTrigger } from '../trigger-attributes.js';

  let { open = $bindable(false), placement = 'bottom', align = 'center', offset = 8, modal = true, openOnHover = false, openDelay = 700, closeDelay = 300, contentLabel, contentStyle } = $props();
</script>

<AesirPopover bind:open {placement} {align} {offset} modal={modal !== false && modal !== 'false'} {openOnHover} {openDelay} {closeDelay} {contentLabel} {contentStyle}>
  {#snippet trigger(props)}
    <span use:connectSlottedTrigger={props}><slot></slot></span>
  {/snippet}
  {#snippet content()}<slot name="content"></slot>{/snippet}
</AesirPopover>
