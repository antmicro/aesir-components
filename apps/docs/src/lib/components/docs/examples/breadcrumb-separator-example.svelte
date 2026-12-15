<script>
  import { AesirBreadcrumb } from '@aesir/svelte';

  const items = [{ label: 'Projects', href: '#projects' }, { label: 'Release notes' }];
</script>

<AesirBreadcrumb separator="chevrons-right" {items} />
