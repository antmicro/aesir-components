<script>
  import { onMount } from 'svelte';
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';

  const STORAGE_KEY = 'aesir-accent';
  const accents = [
    { value: 'blue', label: 'Blue' },
    { value: 'purple', label: 'Purple' },
    { value: 'pink', label: 'Pink' },
    { value: 'orange', label: 'Orange' },
    { value: 'yellow', label: 'Yellow' },
    { value: 'lime', label: 'Lime' },
    { value: 'green', label: 'Green' },
    { value: 'teal', label: 'Teal' },
    { value: 'cyan', label: 'Cyan' }
  ];
  const accentValues = new Set(accents.map(({ value }) => value));

  let accent = $state('blue');

  const setAccent = (value) => {
    if (!accentValues.has(value)) return;
    accent = value;
    document.documentElement.dataset.aesirAccent = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // The selected accent still applies when storage is unavailable.
    }
  };

  onMount(() => {
    const activeAccent = document.documentElement.dataset.aesirAccent;
    if (activeAccent && accentValues.has(activeAccent)) accent = activeAccent;
    else setAccent('blue');
  });
</script>

<AesirToggleGroup type="single" required value={accent} onvaluechange={setAccent} label="Accent color" class="accent-options" size="icon">
  {#each accents as { value, label } (value)}
    <AesirToggleGroupItem {value} aria-label={label} title={label}>
      <span class="swatch" style:--swatch={`var(--ds-emphasis-${value})`} aria-hidden="true"></span>
    </AesirToggleGroupItem>
  {/each}
</AesirToggleGroup>

<style>
  :global(.accent-options) {
    flex-wrap: wrap;
  }

  .swatch {
    width: var(--ds-spacing-5);
    height: var(--ds-spacing-5);
    border-radius: var(--ds-radius-full);
    background: var(--swatch);
    box-shadow: inset 0 0 0 var(--ds-spacing-px) color-mix(in oklch, var(--ds-foreground) 16%, transparent);
  }

  :global(.accent-options [aria-pressed='true']) .swatch {
    outline: var(--ds-spacing-0-5) solid var(--ds-foreground);
    outline-offset: var(--ds-spacing-0-5);
  }
</style>
