<script>
  import { AesirButton, AesirCommandMenu } from '@aesir/svelte';
  let open = $state(false);
  const projects = ['Documentation', 'Infrastructure', 'Website'];
  let project = $state('');
</script>

<AesirButton onclick={() => (open = true)}>Choose project</AesirButton>
<AesirCommandMenu bind:open shortcut={false} label="Choose project" title="Projects" placeholder="Filter projects">
  {#snippet content({ query, close })}
    {#each projects.filter((name) => name.toLowerCase().includes(query.toLowerCase())) as name (name)}
      <AesirButton
        variant="ghost"
        onclick={() => {
          project = name;
          close();
        }}
      >
        {name}
      </AesirButton>
    {:else}
      <p>No matching projects.</p>
    {/each}
  {/snippet}
</AesirCommandMenu>
{#if project}<p role="status">Selected: {project}</p>{/if}
