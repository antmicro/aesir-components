<script>
  import { AesirAvatar } from '@aesir/svelte';
</script>

<div class="examples-row">
  <AesirAvatar src="/images/avatars/jane-smith.png" alt="Jane Smith" fallback="JS" loading="lazy" decoding="async" />
  <AesirAvatar src="/images/avatars/john-doe.png" alt="John Doe" fallback="JD" loading="eager" decoding="auto" />
  <AesirAvatar src="/images/avatars/olivia-smith.png" alt="Olivia Smith" fallback="OS" loading="lazy" decoding="sync" />
</div>

<style>
  .examples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-spacing-3);
  }
</style>
