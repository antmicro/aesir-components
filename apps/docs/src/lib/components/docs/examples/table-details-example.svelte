<script>
  import { AesirTable } from '@aesir/svelte';
</script>

<AesirTable
  showHeader={false}
  copyable
  copyColumn="value"
  caption="Project settings"
  columns={[
    { key: 'setting', label: 'Setting', rowHeader: true },
    { key: 'value', label: 'Value' }
  ]}
  rows={[
    { setting: 'Runtime', value: 'Node.js 24' },
    { setting: 'Region', value: 'Europe' }
  ]}
/>
