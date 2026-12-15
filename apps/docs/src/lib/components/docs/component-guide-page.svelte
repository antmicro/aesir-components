<script>
  import { afterNavigate, pushState } from '$app/navigation';
  import { tick } from 'svelte';
  import { AesirAccordion, AesirButton, AesirSeparator, AesirTabs } from '@aesir/svelte';
  import htmlLogo from '$lib/assets/platforms/html.svg';
  import svelteLogo from '$lib/assets/platforms/svelte.svg';
  import InternalLink from '$lib/components/internal-link.svelte';
  import { resolveInternalHref } from '$lib/utils.js';
  import { alternativeRoute } from '$lib/docs/component-guidance.js';
  import ComponentApi from './component-api.svelte';
  import DocsExample from './docs-example.svelte';

  let { title, route, guidance, sources, children } = $props();

  const topics = [
    { value: 'composition', title: 'Composition' },
    { value: 'content', title: 'Content' },
    { value: 'accessibility', title: 'Accessibility' }
  ];
  const comparison = $derived(guidance[0].comparison);
  const comparisonPreviews = import.meta.glob('./examples/*-guidance-example.svelte', { eager: true, import: 'default' });
  const comparisonSources = import.meta.glob('./examples/*-guidance-example.svelte', { eager: true, query: '?example', import: 'default' });
  const separateGuides = $derived(guidance.length > 1);

  let activeTab = $state('overview');
  let openTopic = $state();

  const componentLabel = (name) =>
    name
      .slice('aesir-'.length)
      .replaceAll('-', ' ')
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

  const platforms = [
    { id: 'svelte', title: 'Svelte', logo: svelteLogo },
    { id: 'html', title: 'Custom Elements', logo: htmlLogo }
  ];

  function selectTab(value) {
    activeTab = value;
    // Keep the deployed .html pathname when navigating within the current page.
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    pushState(`#${value}`, {});
  }

  async function selectFromHash() {
    await tick();
    const hash = window.location.hash.slice(1);
    if (topics.some(({ value }) => value === hash)) openTopic = hash;
    await tick();
    const target = document.getElementById(hash);
    activeTab = target?.closest('[data-docs-panel]')?.id ?? 'overview';
    openTopic ??= target?.closest('[data-usage-topic]')?.dataset.usageTopic;
    if (target) {
      await tick();
      target.scrollIntoView();
    }
  }

  afterNavigate(selectFromHash);
</script>

<svelte:window onhashchange={selectFromHash} onpopstate={selectFromHash} />

<header class="component-heading">
  <h1>{title}</h1>
  <p>{guidance.map((item) => item.summary).join(' ')}</p>
  <nav id="component-resources" class="component-resources" aria-label="Component resources">
    {#each platforms as platform (platform.id)}
      {#each sources.filter(({ platform: id }) => id === platform.id) as file (file.name)}
        <AesirButton href={resolveInternalHref(file.path)} variant="outline" radius="full" aria-label={`View ${platform.title} source for ${componentLabel(file.name)}`}>
          <img class="resource-logo" src={platform.logo} width="20" height="20" alt="" />
          {separateGuides ? `${componentLabel(file.name)} ${platform.title}` : platform.id === 'html' ? 'HTML' : platform.title}
        </AesirButton>
      {/each}
    {/each}
  </nav>
</header>

{#key route}
  <AesirTabs
    items={[
      { value: 'overview', label: 'Overview', content: overview },
      { value: 'api', label: 'API', content: api }
    ]}
    bind:value={() => activeTab, selectTab}
    label="Component documentation"
    class="component-tabs"
    variant="line"
    border
  />
{/key}

{#snippet overview()}
  <div id="overview" class="component-panel" data-docs-panel>
    <section class="docs-markdown" aria-labelledby="usage">
      <h2 id="usage">Usage</h2>
      {#each guidance as item (item.name)}
        {#if separateGuides}<h3>{componentLabel(item.name)}</h3>{/if}
        <p>{item.useWhen.join(' ')} Use instead:</p>
        <ul>
          {#each item.useInstead as alternative (alternative)}
            <li>
              <InternalLink href={alternativeRoute(alternative)}>{componentLabel(alternative.chart ? 'aesir-' + alternative.chart : alternative.component)}</InternalLink>
              {alternative.reason}
            </li>
          {/each}
        </ul>
      {/each}
      <AesirAccordion items={topics} bind:value={openTopic} data-usage-details>
        {#snippet itemContent({ item: topic })}
          <div id={topic.value} class="docs-markdown" data-usage-topic={topic.value}>
            {#each guidance as item (item.name)}
              <p id={separateGuides ? `${item.name}-${topic.value}` : undefined}>
                {#if separateGuides}<strong>{componentLabel(item.name)}:</strong>{/if}
                {item[topic.value].join(' ')}
              </p>
            {/each}
            {#if topic.value === 'content' && comparison}
              {@const path = `./examples/${comparison.file}.svelte`}
              {@const Comparison = comparisonPreviews[path]}
              <h4 id={comparison.file}>{comparison.title}</h4>
              <p>
                {#each comparison.caption.split('`') as part, index (index)}
                  {#if index % 2}<code>{part}</code>{:else}{part}{/if}
                {/each}
              </p>
              <DocsExample title={comparison.title} source={comparisonSources[path]}><Comparison /></DocsExample>
            {/if}
          </div>
        {/snippet}
      </AesirAccordion>
    </section>

    <section class="component-examples" aria-labelledby="examples">
      <h2 id="examples">Examples</h2>
      <AesirSeparator />
      <div class="docs-markdown docs-markdown--with-layout-title">{@render children?.()}</div>
    </section>
  </div>
{/snippet}

{#snippet api()}
  <div id="api" class="component-panel" data-docs-panel>
    <ComponentApi {route} />
  </div>
{/snippet}

<style>
  .component-heading {
    display: grid;
    gap: var(--ds-spacing-3);
    margin-bottom: var(--ds-spacing-6);
  }

  .component-heading p {
    color: var(--ds-foreground-muted);
    line-height: 1.65;
    font-size: var(--ds-font-size-lg);
  }

  .component-resources {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-spacing-2);
    margin-top: var(--ds-spacing-2);
  }

  .resource-logo {
    display: block;
    width: var(--ds-spacing-5);
    height: var(--ds-spacing-5);
    flex: none;
  }

  :global(.component-tabs > .aesir-tabs__panel) {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    overflow-wrap: normal;
  }

  .component-panel {
    min-width: 0;
    margin-top: var(--ds-spacing-6);
    scroll-margin-top: calc(var(--header-height) + var(--ds-spacing-6));
  }

  .component-examples {
    margin-top: var(--ds-spacing-8);
  }

  .component-examples > :global(.aesir-separator) {
    margin-block: var(--ds-spacing-3);
  }

  .component-panel :global([data-usage-details]) {
    padding-inline: var(--ds-spacing-3);
    border: var(--ds-spacing-px) solid var(--ds-border);
    border-radius: var(--ds-radius-lg);
  }

  .component-panel :global([data-usage-details] .aesir-accordion__item:first-child) {
    border-top: 0;
  }

  .component-panel :global([data-usage-details] .aesir-accordion__item:last-child) {
    border-bottom: 0;
  }

  .component-panel > :global(.component-api),
  .component-panel :global(.docs-markdown > h1:first-child + *) {
    margin-top: 0;
  }
</style>
