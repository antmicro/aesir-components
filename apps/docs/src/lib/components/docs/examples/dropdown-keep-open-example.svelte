<script>
  import { AesirButton, AesirDropdown } from '@aesir/svelte';

  let open = $state(false);
  let items = $state([
    { label: 'Owner', value: 'owner', role: 'menuitemcheckbox', checked: true },
    { label: 'Updated', value: 'updated', role: 'menuitemcheckbox', checked: false }
  ]);
  function toggle(selected) {
    items = items.map((item) => (item.value === selected.value ? { ...item, checked: !item.checked } : item));
  }
</script>

<AesirDropdown bind:open closeOnSelect={false} {items} onselect={toggle}>
  {#snippet trigger(props)}<AesirButton variant="outline" {...props}>Choose columns</AesirButton>{/snippet}
</AesirDropdown>
<p>
  {open ? 'Choose columns' : 'Visible columns'}: {items
    .filter((item) => item.checked)
    .map((item) => item.label)
    .join(', ') || 'None'}
</p>
