<script>
  import { AesirTreeView } from '@aesir/svelte';

  const items = [
    { value: 'src', label: 'src', items: [{ value: 'app', label: 'app.ts' }] },
    { value: 'readme', label: 'README.md' }
  ];
</script>

<AesirTreeView label="Choose a folder" selectBranches lines={false} {items} />
