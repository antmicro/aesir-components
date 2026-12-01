<script module lang="ts">
  export type CalendarSelection = { start: string; end: string };
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import { AesirIcon } from '../aesir-icon/index.js';

  type CalendarProps = {
    value?: CalendarSelection;
    mode?: 'single' | 'range';
    label?: string;
    locale?: string;
    min?: string;
    max?: string;
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    isDateUnavailable?: (date: string) => boolean;
    disabled?: boolean;
    onselect?: (value: CalendarSelection) => void;
  };

  let {
    value = $bindable({ start: '', end: '' }),
    mode = 'single',
    label = 'Calendar',
    locale = 'en-US',
    min,
    max,
    weekStartsOn,
    isDateUnavailable,
    disabled = false,
    onselect
  }: CalendarProps = $props();

  let grid: HTMLDivElement;
  let cursor = $state('');
  let preview = $state<{ start: string; end: string }>();
  const localDate = (year: number, month: number, day: number) => {
    // Calendar cells are immutable computed values.
    // eslint-disable-next-line svelte/prefer-svelte-reactivity
    const date = new Date(0);
    date.setFullYear(year, month, day);
    date.setHours(12, 0, 0, 0);
    return date;
  };
  const parse = (date: string) => {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!parts) return new Date();
    const candidate = localDate(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    return candidate.getFullYear() === Number(parts[1]) && candidate.getMonth() + 1 === Number(parts[2]) && candidate.getDate() === Number(parts[3]) ? candidate : new Date();
  };
  const iso = (date: Date) => `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const boundedViewDate = (selected: string, minimum?: string, maximum?: string) => {
    const date = parse(selected);
    const day = iso(date);
    if (minimum && day < minimum) return parse(minimum);
    if (maximum && day > maximum) return parse(maximum);
    return date;
  };
  let view = $derived(boundedViewDate(value.end || value.start, min, max));
  const monthFormat = $derived(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }));
  const dayFormat = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'full' }));
  const firstWeekday = $derived(weekStartsOn ?? ((new Intl.Locale(locale) as Intl.Locale & { weekInfo?: { firstDay: number } }).weekInfo?.firstDay ?? 1) % 7);
  const weekdays = $derived([...Array(7)].map((_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 7 + ((firstWeekday + i) % 7)))));
  const cells = $derived.by(() => {
    const year = view.getFullYear();
    const month = view.getMonth();
    const offset = (localDate(year, month, 1).getDay() - firstWeekday + 7) % 7;
    return Array.from({ length: 42 }, (_, index) => localDate(year, month, index - offset + 1));
  });
  const unavailable = (date: string) => Boolean(disabled || (min && date < min) || (max && date > max) || isDateUnavailable?.(date));
  const availableDates = $derived(cells.map(iso).filter((date) => !unavailable(date)));
  const previewDates = $derived.by(() => {
    if (mode !== 'range' || value.end || !preview || preview.start !== value.start || unavailable(preview.end)) return [];
    const [first, last] = [preview.start, preview.end].sort();
    return availableDates.filter((date) => date !== value.start && date >= first && date <= last);
  });
  const tabStop = $derived(
    [cursor, value.end, value.start, iso(new Date())].find((date) => availableDates.includes(date)) ?? availableDates.find((date) => date.slice(0, 7) === iso(view).slice(0, 7)) ?? availableDates[0]
  );

  export function focus() {
    grid?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }

  const shift = (amount: number) => {
    cursor = '';
    preview = undefined;
    view = localDate(view.getFullYear(), view.getMonth() + amount, 1);
  };

  const focusDate = async (date: Date) => {
    view = date;
    cursor = iso(date);
    await tick();
    grid?.querySelector<HTMLButtonElement>(`[data-date="${cursor}"]`)?.focus();
  };

  const select = (date: Date) => {
    const next = iso(date);
    if (unavailable(next)) return;
    preview = undefined;
    if (mode === 'single') value = { start: next, end: next };
    else if (!value.start || value.end) value = { start: next, end: '' };
    else value = next < value.start ? { start: next, end: value.start } : { start: value.start, end: next };
    onselect?.(value);
    void focusDate(date);
  };

  const previewRange = (date: string) => {
    preview = mode === 'range' && value.start && !value.end && !unavailable(date) ? { start: value.start, end: date } : undefined;
  };

  const onDateKeydown = (event: KeyboardEvent, date: Date) => {
    let next: Date | undefined;
    if (event.key === 'ArrowLeft') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    if (event.key === 'ArrowRight') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    if (event.key === 'ArrowUp') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() - 7);
    if (event.key === 'ArrowDown') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() + 7);
    if (event.key === 'Home') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() - firstWeekday + 7) % 7));
    if (event.key === 'End') next = localDate(date.getFullYear(), date.getMonth(), date.getDate() + (6 - ((date.getDay() - firstWeekday + 7) % 7)));
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const month = date.getMonth() + (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1);
      next = localDate(date.getFullYear(), month, Math.min(date.getDate(), localDate(date.getFullYear(), month + 1, 0).getDate()));
    }
    if (!next) return;
    event.preventDefault();
    const direction = next < date ? -1 : 1;
    while (unavailable(iso(next)) && Math.abs(next.getTime() - date.getTime()) < 366 * 86400000) next.setDate(next.getDate() + direction);
    const nextDay = iso(next);
    if (!unavailable(nextDay)) void focusDate(next).then(() => previewRange(nextDay));
  };
</script>

<div class="calendar" role="group" aria-label={label}>
  <header>
    <button type="button" aria-label="Previous month" disabled={disabled || Boolean(min && iso(localDate(view.getFullYear(), view.getMonth(), 0)) < min)} onclick={() => shift(-1)}>
      <AesirIcon name="chevron-left" />
    </button>
    <strong aria-live="polite">{monthFormat.format(view)}</strong>
    <button type="button" aria-label="Next month" disabled={disabled || Boolean(max && iso(localDate(view.getFullYear(), view.getMonth() + 1, 1)) > max)} onclick={() => shift(1)}>
      <AesirIcon name="chevron-right" />
    </button>
  </header>
  <div
    bind:this={grid}
    class="calendar__grid"
    role="group"
    aria-label={monthFormat.format(view)}
    onpointerleave={() => (preview = undefined)}
    onfocusout={(event) => {
      if (!(event.relatedTarget instanceof Node && grid.contains(event.relatedTarget))) preview = undefined;
    }}
  >
    {#each weekdays as day, index (index)}<span class="weekday">{day}</span>{/each}
    {#each cells as date (iso(date))}
      {@const dateValue = iso(date)}
      {@const endpoint = dateValue === value.start || (mode === 'range' && dateValue === value.end)}
      {@const withinRange = mode === 'range' && Boolean(value.start && value.end && dateValue > value.start && dateValue < value.end)}
      {@const previewed = previewDates.includes(dateValue)}
      <button
        data-date={dateValue}
        type="button"
        class={[date.getMonth() !== view.getMonth() && 'outside', withinRange && 'in-range', endpoint && 'selected', previewed && 'in-preview']}
        data-preview-end={(previewed && dateValue === preview?.end) || undefined}
        aria-label={dayFormat.format(date)}
        aria-pressed={endpoint || withinRange}
        tabindex={dateValue === tabStop ? 0 : -1}
        disabled={unavailable(dateValue)}
        onclick={() => select(date)}
        onpointerenter={(event) => {
          if (event.pointerType !== 'touch') previewRange(dateValue);
        }}
        onfocus={() => (cursor = dateValue)}
        onkeydown={(event) => onDateKeydown(event, date)}
      >
        {date.getDate()}
      </button>
    {/each}
  </div>
</div>

<style>
  .calendar {
    color: var(--ds-foreground);
    font-size: var(--ds-font-size-sm);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--ds-spacing-3);
  }
  header strong {
    order: var(--aesir-calendar-heading-order, 0);
    margin-inline-end: var(--aesir-calendar-heading-margin-end, 0);
  }
  header button,
  .calendar__grid button {
    display: grid;
    cursor: pointer;
    border: 0;
    border-radius: var(--ds-radius-md);
    background: transparent;
    color: var(--ds-foreground);
    font-family: inherit;
    font-size: var(--ds-font-size-sm);
    place-items: center;
  }
  header button {
    width: var(--ds-spacing-8);
    height: var(--ds-spacing-8);
  }
  .calendar__grid {
    --calendar-gap: var(--ds-spacing-1);
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: var(--calendar-gap);
  }
  .weekday {
    padding-block: var(--ds-spacing-1);
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
    text-align: center;
  }
  .calendar__grid button {
    inline-size: 100%;
    block-size: var(--aesir-calendar-day-height, auto);
    aspect-ratio: 1;
    font-size: var(--ds-font-size-sm);
  }
  header button:hover:not(:disabled),
  .calendar__grid button:hover:not(:disabled):not(.selected):not(.in-preview) {
    background: var(--ds-surface-hover);
  }
  .calendar__grid button.outside {
    color: var(--ds-foreground-muted);
    opacity: 0.55;
  }
  .calendar__grid button.in-range {
    background: var(--ds-accent-surface);
    color: var(--ds-accent-text);
  }
  .calendar__grid button.in-preview {
    position: relative;
    isolation: isolate;
    opacity: 1;
  }
  .calendar__grid button.in-preview::before {
    position: absolute;
    z-index: -1;
    inset-block: 0;
    inset-inline: var(--preview-inset-start, 0) var(--preview-inset-end, 0);
    border-radius: inherit;
    background: var(--ds-surface-hover);
    content: '';
    pointer-events: none;
  }
  .in-preview + .in-preview:not(:nth-of-type(7n + 1)) {
    --preview-inset-start: calc(var(--calendar-gap) / -2);
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  .in-preview:not(:nth-of-type(7n)):has(+ .in-preview) {
    --preview-inset-end: calc(var(--calendar-gap) / -2);
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .calendar__grid button[data-preview-end]::before {
    background: var(--ds-surface-active);
  }
  .calendar__grid button.selected {
    background: var(--ds-accent);
    color: var(--ds-accent-foreground);
    opacity: 1;
  }
  .calendar__grid button:disabled {
    cursor: default;
    opacity: 0.25;
  }
  button:focus-visible {
    outline: var(--ds-spacing-0-5) solid var(--ds-accent-ring);
    outline-offset: var(--ds-spacing-px);
  }
</style>
