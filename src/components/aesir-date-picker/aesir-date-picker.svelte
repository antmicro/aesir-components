<script lang="ts">
  import { tick } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { AesirCalendar } from '../aesir-calendar/index.js';
  import { AesirIcon } from '../aesir-icon/index.js';
  import { restoreOnFormReset } from '../form-reset.svelte.js';
  import { autoUpdateAnchoredPosition, portal, registerDismissableOverlay, showInTopLayer, tabOutOfPanel } from '../overlay/overlay.js';
  type DatePickerProps = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onselect'> & {
    value?: string;
    open?: boolean;
    label: string;
    locale?: string;
    min?: string;
    max?: string;
    name?: string;
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    isDateUnavailable?: (date: string) => boolean;
    disabled?: boolean;
    onselect?: (date: string) => void;
    class?: string;
  };
  let {
    value = $bindable(''),
    open = $bindable(false),
    label,
    locale = 'en-US',
    min,
    max,
    name,
    weekStartsOn,
    isDateUnavailable,
    disabled = false,
    onselect,
    class: className = '',
    ...restProps
  }: DatePickerProps = $props();
  let root: HTMLDivElement;
  let trigger: HTMLButtonElement;
  let resetControl = $state<HTMLInputElement>();
  let calendar = $state<HTMLDivElement>();
  let position = $state('');
  const initialValue = $state.snapshot(value);
  restoreOnFormReset(
    () => resetControl,
    () => {
      value = initialValue;
      open = false;
    }
  );
  const uid = $props.id();
  const calendarId = `${uid}-calendar`;
  let calendarControl = $state<{ focus: () => void }>();

  const select = (date: string) => {
    value = date;
    open = false;
    onselect?.(date);
    trigger?.focus();
  };
  const openCalendar = async () => {
    open = !open;
    if (!open) return;
    await tick();
    calendarControl?.focus();
  };
  $effect(() => {
    if (disabled && open) open = false;
  });
  $effect(() => {
    if (!open || !trigger || !calendar) return;
    return autoUpdateAnchoredPosition(trigger, calendar, { width: 304 }, (next: { style: string }) => (position = next.style));
  });
  $effect(() => {
    if (!open || !root) return;
    return registerDismissableOverlay(root.ownerDocument, {
      branches: () => [root, calendar],
      exclusive: true,
      onDismiss: (reason: string) => {
        open = false;
        if (reason === 'escape') trigger?.focus();
      }
    });
  });
</script>

<div bind:this={root} class={`date-picker ${className ?? ''}`.trim()} {...restProps}>
  <input bind:this={resetControl} type="hidden" {name} {value} {disabled} />
  {#if label}<label class="date-picker__label" for={uid}>{label}</label>{/if}
  <button bind:this={trigger} id={uid} class="date-picker__trigger" type="button" {disabled} aria-haspopup="dialog" aria-expanded={open} aria-controls={calendarId} onclick={openCalendar}>
    <AesirIcon name="calendar" size={17} />
    <span>{value || 'Select a date'}</span>
    <AesirIcon name="chevron-down" size={15} />
  </button>
</div>
{#if open}
  <div
    use:portal
    use:showInTopLayer
    bind:this={calendar}
    id={calendarId}
    class="date-picker__calendar aesir-overlay-motion"
    data-motion="popover"
    data-state="open"
    role="dialog"
    aria-label="Choose date"
    tabindex="-1"
    style={position}
    onkeydown={(event) => {
      if (tabOutOfPanel(event, calendar, trigger)) open = false;
    }}
  >
    <AesirCalendar bind:this={calendarControl} value={{ start: value, end: '' }} {locale} {min} {max} {weekStartsOn} {isDateUnavailable} onselect={({ start }) => select(start)} />
  </div>
{/if}

<style>
  .date-picker {
    position: relative;
    display: grid;
    gap: var(--ds-spacing-2);
  }
  .date-picker__label {
    color: var(--ds-foreground);
    font-size: var(--ds-font-size-sm);
    font-weight: 600;
  }
  .date-picker__trigger {
    display: flex;
    width: 100%;
    height: var(--ds-spacing-10);
    align-items: center;
    gap: var(--ds-spacing-2);
    cursor: pointer;
    touch-action: manipulation;
    padding: 0 var(--ds-spacing-3);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-lg);
    background: var(--ds-background);
    color: var(--ds-foreground);
    font-family: inherit;
    font-size: var(--ds-font-size-sm);
    text-align: left;
    transition:
      background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-subtle),
      border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-subtle),
      box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-subtle),
      transform var(--ds-motion-duration-fast) var(--ds-motion-easing-out);
  }
  .date-picker__trigger:hover:not(:disabled) {
    border-color: var(--ds-border-hover);
    background: var(--ds-surface-hover);
  }
  .date-picker__trigger:active:not(:disabled) {
    transform: translateY(var(--ds-spacing-px));
  }
  .date-picker__trigger:focus-visible {
    outline: none;
    box-shadow: 0 0 0 var(--ds-spacing-0-5) var(--ds-accent-ring);
  }
  .date-picker__trigger:disabled {
    cursor: default;
    opacity: var(--ds-opacity-50);
  }
  .date-picker__trigger span {
    flex: 1;
  }
  .date-picker__calendar {
    inset: 0 auto auto 0;
    margin: 0;
    overflow: auto;
    color: inherit;
    position: fixed;
    z-index: var(--aesir-overlay-z-popover, 50);
    padding: var(--ds-spacing-3);
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-lg);
    background: var(--ds-background-secondary);
    box-shadow: 0 var(--ds-spacing-2) var(--ds-spacing-6) color-mix(in oklch, var(--ds-fixed-black) 14%, transparent);
    font-size: var(--ds-font-size-sm);
  }
  @media (prefers-reduced-motion: reduce) {
    .date-picker__trigger {
      transition-duration: var(--ds-motion-duration-instant);
    }
    .date-picker__trigger:active:not(:disabled) {
      transform: none;
    }
  }
</style>
