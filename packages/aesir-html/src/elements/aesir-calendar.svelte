<svelte:options customElement={{ tag: 'aesir-calendar', props: { value: { type: 'Object' }, disabled: { type: 'Boolean' }, weekStartsOn: { attribute: 'week-starts-on', type: 'Number' } } }} />

<script>
  import { AesirCalendar } from '@aesir/svelte/components/aesir-calendar';
  import { blockDisabledClick } from '../disabled-click.js';

  let { value = $bindable({ start: '', end: '' }), mode, label, locale, min, max, weekStartsOn, disabled } = $props();
  const host = $host();
  blockDisabledClick(host, () => disabled);
  const onselect = (next) => host.dispatchEvent(new CustomEvent('select', { detail: next, bubbles: true, composed: true }));
</script>

<AesirCalendar bind:value {mode} {label} {locale} {min} {max} {weekStartsOn} {disabled} {onselect} />
