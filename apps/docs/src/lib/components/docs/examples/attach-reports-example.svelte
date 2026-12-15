<script>
  import { AesirFileUpload } from '@aesir/svelte';
</script>

<AesirFileUpload label="Attach inspection reports" description="Up to 3 PDFs, 5 MB each." accept=".pdf" multiple maxFiles={3} maxSize={5_000_000} />
