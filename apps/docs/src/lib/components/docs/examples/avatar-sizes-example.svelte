<script>
  import { AesirAvatar } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirAvatar size="2xs" fallback="JS" alt="Jane Smith" />
  <AesirAvatar size="xs" fallback="JS" alt="Jane Smith" />
  <AesirAvatar size="sm" fallback="JS" alt="Jane Smith" />
  <AesirAvatar size="default" fallback="JS" alt="Jane Smith" />
  <AesirAvatar size="lg" fallback="JS" alt="Jane Smith" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
