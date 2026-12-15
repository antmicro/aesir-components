<script>
  import { AesirButton, AesirDrawer, AesirIcon, AesirToggleGroup, AesirToggleGroupItem } from '@aesir/svelte';
  import { setMode, userPrefersMode } from 'mode-watcher';
  import { getDocsPlatform } from '$lib/docs/platform-context.svelte.js';
  import AccentPicker from './accent-picker.svelte';
  import ThemePicker from './theme-picker.svelte';

  const platform = getDocsPlatform();
  let open = $state(false);
  let trigger = $state(null);
</script>

<AesirButton bind:ref={trigger} variant="outline" class="settings-trigger" aria-haspopup="dialog" aria-expanded={open} aria-label="Documentation settings" onclick={() => (open = true)}>
  <AesirIcon name="settings" size={16} aria-hidden="true" />
  <span>{platform.value === 'html' ? 'HTML' : 'Svelte'}</span>
</AesirButton>

<AesirDrawer bind:open side="right" label="Documentation settings" closeLabel="Close settings" returnFocus={trigger}>
  {#snippet header()}
    <h2>Settings</h2>
  {/snippet}
  <div class="settings">
    <section class="settings__choice">
      <h3>Code examples</h3>
      <AesirToggleGroup type="single" required value={platform.value} onvaluechange={(value) => (platform.value = value)} variant="outline" size="sm" spacing={0} label="Code examples">
        <AesirToggleGroupItem value="svelte">Svelte</AesirToggleGroupItem>
        <AesirToggleGroupItem value="html">HTML</AesirToggleGroupItem>
      </AesirToggleGroup>
    </section>
    <section class="settings__choice">
      <h3>Appearance</h3>
      <AesirToggleGroup type="single" required value={userPrefersMode.current} onvaluechange={setMode} variant="outline" size="sm" spacing={0} label="Appearance">
        <AesirToggleGroupItem value="system">System</AesirToggleGroupItem>
        <AesirToggleGroupItem value="light">Light</AesirToggleGroupItem>
        <AesirToggleGroupItem value="dark">Dark</AesirToggleGroupItem>
      </AesirToggleGroup>
    </section>
    <section class="settings__choice">
      <h3>Theme</h3>
      <ThemePicker />
    </section>
    <section class="settings__choice">
      <h3>Accent color</h3>
      <AccentPicker />
    </section>
  </div>
</AesirDrawer>

<style>
  :global(.settings-trigger) {
    padding-inline: var(--ds-spacing-3);
  }

  h2 {
    margin: 0;
    font-size: var(--ds-font-size-lg);
  }

  .settings {
    display: grid;
    gap: var(--ds-spacing-6);
    padding: var(--ds-spacing-5) var(--ds-spacing-4);
  }

  .settings__choice {
    display: grid;
    justify-items: start;
    gap: var(--ds-spacing-2);
  }

  .settings__choice h3 {
    margin: 0;
    color: var(--ds-foreground-muted);
    font-size: var(--ds-font-size-xs);
    font-weight: var(--ds-font-weight-medium);
  }
</style>
