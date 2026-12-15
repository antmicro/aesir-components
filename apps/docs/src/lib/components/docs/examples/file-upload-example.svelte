<script>
  import { AesirFileUpload } from '@aesir/svelte';
  let message = $state('PDF files only.');
</script>

<AesirFileUpload accept=".pdf" description={message} onreject={() => (message = 'Choose a PDF file instead.')} />
