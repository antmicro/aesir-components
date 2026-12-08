<svelte:options customElement={{ tag: 'aesir-toggle-group', props: { disabled: { type: 'Boolean', reflect: true }, required: { type: 'Boolean' } } }} />

<script>
  import { onMount, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { blockDisabledClick } from '../disabled-click.js';
  let {
    type = 'single',
    value = $bindable(''),
    orientation = 'horizontal',
    spacing = '2',
    variant = 'default',
    size = 'default',
    disabled = false,
    required = false,
    label = 'Toggle group'
  } = $props();
  const host = $host();
  blockDisabledClick(host, () => disabled);
  let root;
  let mounted = $state(false);
  // DOM bookkeeping for restoring each toggle, not reactive component state.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const disabledByGroup = new Map();

  const values = () =>
    type === 'multiple'
      ? String(value || '')
          .split(',')
          .filter(Boolean)
      : [String(value || '')];
  const sync = () => {
    for (const item of host.querySelectorAll('aesir-toggle[value]')) {
      if (item.variant !== variant) item.variant = variant;
      if (item.size !== size) item.size = size;
      if (disabled) {
        if (!disabledByGroup.has(item)) disabledByGroup.set(item, item.disabled);
        if (!item.hasAttribute('disabled')) item.setAttribute('disabled', '');
      } else if (disabledByGroup.has(item)) {
        const original = disabledByGroup.get(item);
        if (item.hasAttribute('disabled') !== original) item.toggleAttribute('disabled', original);
        disabledByGroup.delete(item);
      }
      const pressed = values().includes(item.getAttribute('value'));
      if (item.pressed !== pressed) item.pressed = pressed;
    }
    for (const [item, original] of disabledByGroup) {
      if (host.contains(item)) continue;
      if (item.hasAttribute('disabled') !== original) item.toggleAttribute('disabled', original);
      disabledByGroup.delete(item);
    }
  };

  $effect(() => {
    type;
    value;
    variant;
    size;
    disabled;
    // Child Custom Element accessors flush updates synchronously. Keep their
    // reactive state out of this group's effect dependencies.
    if (mounted) untrack(sync);
  });

  const onChange = (event) => {
    if (disabled) return;
    const item = event.target.closest?.('aesir-toggle[value]');
    if (!item || !host.contains(item)) return;
    const itemValue = item.getAttribute('value');
    if (required && type !== 'multiple' && !event.detail.pressed) return sync();
    if (type === 'multiple') {
      const next = new SvelteSet(values());
      event.detail.pressed ? next.add(itemValue) : next.delete(itemValue);
      value = [...next].join(',');
    } else value = event.detail.pressed ? itemValue : '';
    host.dispatchEvent(new CustomEvent('value-change', { detail: { value }, bubbles: true, composed: true }));
    sync();
  };

  onMount(() => {
    host.addEventListener('pressed-change', onChange);
    const observer = new MutationObserver(() => {
      if (!mounted || !host.isConnected) return;
      sync();
      if (disabled) {
        for (const item of host.querySelectorAll('aesir-toggle[value]')) {
          if (!item.disabled) item.disabled = true;
        }
      }
    });
    observer.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    const timer = setTimeout(() => (mounted = true), 0);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      host.removeEventListener('pressed-change', onChange);
      for (const [item, original] of disabledByGroup) {
        if (item.hasAttribute('disabled') !== original) item.toggleAttribute('disabled', original);
      }
      disabledByGroup.clear();
    };
  });
</script>

<div bind:this={root} class="aesir-toggle-group" data-orientation={orientation} data-spacing={spacing} role="group" aria-label={label}>
  <slot onslotchange={sync}></slot>
</div>

<style>
  :host {
    display: inline-block;
  }
  .aesir-toggle-group {
    display: inline-flex;
    align-items: center;
    gap: var(--ds-spacing-2);
    isolation: isolate;
  }
  .aesir-toggle-group[data-spacing='0'] {
    gap: 0;
  }
  .aesir-toggle-group[data-orientation='vertical'] {
    flex-direction: column;
    align-items: stretch;
  }
  :global(::slotted(aesir-toggle)) {
    position: relative;
    display: inline-block;
  }
  :global(::slotted(aesir-toggle[pressed])),
  :global(::slotted(aesir-toggle:focus-within)) {
    z-index: 1;
  }
  .aesir-toggle-group[data-orientation='horizontal'] :global(::slotted(aesir-toggle:not(:first-child))) {
    margin-inline-start: calc(var(--ds-spacing-px) * -1);
  }
  .aesir-toggle-group[data-orientation='vertical'] :global(::slotted(aesir-toggle:not(:first-child))) {
    margin-block-start: calc(var(--ds-spacing-px) * -1);
  }
  .aesir-toggle-group[data-spacing='0'] {
    --aesir-toggle-group-radius: var(--ds-radius-md);
  }
  .aesir-toggle-group[data-spacing='0'] :global(::slotted(aesir-toggle)) {
    --ds-radius-md: 0;
  }
  .aesir-toggle-group[data-spacing='0'][data-orientation='horizontal'] :global(::slotted(aesir-toggle:first-child)) {
    --ds-radius-md: var(--aesir-toggle-group-radius) 0 0 var(--aesir-toggle-group-radius);
  }
  .aesir-toggle-group[data-spacing='0'][data-orientation='horizontal'] :global(::slotted(aesir-toggle:last-child)) {
    --ds-radius-md: 0 var(--aesir-toggle-group-radius) var(--aesir-toggle-group-radius) 0;
  }
  .aesir-toggle-group[data-spacing='0'][data-orientation='vertical'] :global(::slotted(aesir-toggle:first-child)) {
    --ds-radius-md: var(--aesir-toggle-group-radius) var(--aesir-toggle-group-radius) 0 0;
  }
  .aesir-toggle-group[data-spacing='0'][data-orientation='vertical'] :global(::slotted(aesir-toggle:last-child)) {
    --ds-radius-md: 0 0 var(--aesir-toggle-group-radius) var(--aesir-toggle-group-radius);
  }
  .aesir-toggle-group[data-spacing='0'] :global(::slotted(aesir-toggle:only-child)) {
    --ds-radius-md: var(--aesir-toggle-group-radius);
  }
</style>
