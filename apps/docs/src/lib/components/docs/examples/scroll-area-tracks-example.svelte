<script>
  import { AesirScrollArea } from '@aesir/svelte';
</script>

{#snippet log()}
  <ol>
    <li>Build queued</li>
    <li>Dependencies installed</li>
    <li>Sources compiled</li>
    <li>Tests passed</li>
    <li>Artifact published</li>
  </ol>
{/snippet}

<div class="tracks">
  <div>
    <strong>On hover</strong>
    <AesirScrollArea type="hover" label="Log with hover track">{@render log()}</AesirScrollArea>
  </div>
  <div>
    <strong>While scrolling</strong>
    <AesirScrollArea type="scroll" label="Log with scrolling track">{@render log()}</AesirScrollArea>
  </div>
  <div>
    <strong>On overflow</strong>
    <AesirScrollArea type="auto" label="Log with automatic track">{@render log()}</AesirScrollArea>
  </div>
  <div>
    <strong>Always visible</strong>
    <AesirScrollArea type="always" label="Log with persistent track">{@render log()}</AesirScrollArea>
  </div>
</div>

<style>
  .tracks {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--ds-spacing-40)), 1fr));
    gap: var(--ds-spacing-4);
  }
  .tracks > div {
    display: grid;
    grid-template-rows: auto var(--ds-spacing-16);
    gap: var(--ds-spacing-2);
  }
</style>
