<script>
  import { onMount } from 'svelte';
  import { AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';

  const STORAGE_KEY = 'aesir-theme';
  const themes = [
    { value: 'default', label: 'Default' },
    { value: 'mist', label: 'Mist' },
    { value: 'protan-deutan', label: 'Protanopia / deuteranopia' },
    { value: 'tritan', label: 'Tritanopia' }
  ];
  const themeValues = new Set(themes.map(({ value }) => value));

  let theme = $state('mist');

  const setTheme = (value) => {
    if (!themeValues.has(value)) return;
    theme = value;
    if (value === 'default') delete document.documentElement.dataset.aesirTheme;
    else document.documentElement.dataset.aesirTheme = value;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  };

  onMount(() => {
    const activeTheme = document.documentElement.dataset.aesirTheme;
    if (activeTheme && themeValues.has(activeTheme)) theme = activeTheme;
    else theme = 'default';
  });
</script>

<AesirToggleGroup type="single" required value={theme} onvaluechange={setTheme} label="Interface theme" size="sm" class="theme-options">
  {#each themes as { value, label } (value)}
    <AesirToggleGroupItem {value}>{label}</AesirToggleGroupItem>
  {/each}
</AesirToggleGroup>

<style>
  :global(.theme-options) {
    flex-wrap: wrap;
  }
</style>
